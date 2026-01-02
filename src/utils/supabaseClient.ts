import { createClient } from '@supabase/supabase-js';
import type { Analysis } from '../types';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

console.log('🔧 Supabase Configuration Check:');
console.log('URL:', supabaseUrl ? '✅ Present' : '❌ Missing');
console.log('Key:', supabaseKey ? '✅ Present' : '❌ Missing');

if (!supabaseUrl || !supabaseKey || supabaseUrl.includes('your-project-ref') || supabaseKey.includes('your-anon-key')) {
  console.error('❌ Missing Supabase environment variables');
  console.warn('⚠️ Using placeholder Supabase credentials. Please update .env with your actual Supabase project URL and API key.');
  // Don't throw error, allow app to continue without Supabase
}

// Create Supabase client with minimal, stable configuration
export const supabase = supabaseUrl && supabaseKey && !supabaseUrl.includes('your-project-ref') ? createClient(supabaseUrl, supabaseKey, {
  auth: {
    autoRefreshToken: true,
    persistSession: true,
    detectSessionInUrl: true
  }
}) : null;

// Test connection on initialization
if (supabase) {
  supabase.auth.getSession().then(({ data, error }) => {
    if (error) {
      console.error('❌ Supabase connection error:', error);
    } else {
      console.log('✅ Supabase connected successfully');
    }
  }).catch(err => {
    console.error('❌ Supabase initialization failed:', err);
  });
} else {
  console.warn('⚠️ Supabase not initialized - using placeholder credentials');
}

async function uploadImage(imageUrl: string): Promise<string> {
  try {
    // Convert base64 to blob
    const response = await fetch(imageUrl);
    const blob = await response.blob();
    
    // Generate unique filename
    const filename = `${Date.now()}-${Math.random().toString(36).substring(2)}.jpg`;
    const filePath = `ultrasounds/${filename}`;

    // Upload to Supabase Storage
    const { error: uploadError, data } = await supabase.storage
      .from('images')
      .upload(filePath, blob, {
        contentType: 'image/jpeg',
        cacheControl: '3600'
      });

    if (uploadError) {
      console.error('Storage upload error:', uploadError);
      throw uploadError;
    }

    // Get public URL
    const { data: { publicUrl } } = supabase.storage
      .from('images')
      .getPublicUrl(filePath);

    return publicUrl;
  } catch (error) {
    console.error('Error uploading image:', error);
    return imageUrl; // Fallback to original URL if upload fails
  }
}

export async function saveAnalysis(analysis: Analysis) {
  try {
    const { data: { user }, error: userError } = await supabase.auth.getUser();
    
    if (userError) {
      console.error('Auth error:', userError);
      throw new Error('Authentication error: ' + userError.message);
    }
    
    if (!user) {
      throw new Error('User not authenticated');
    }

    console.log('💾 Saving analysis for user:', user.id);

    // Upload image and get public URL
    const imageUrl = await uploadImage(analysis.imageUrl);

    // Parse gestational week to integer
    const gestationalWeek = parseInt(analysis.pregnancyDetails?.gestationalWeek || '0');

    const { error } = await supabase
      .from('analysis_results')
      .insert([
        {
          user_id: user.id,
          diagnosis: analysis.diagnosis,
          findings: analysis.findings,
          recommendations: analysis.recommendations,
          confidence: analysis.confidence,
          image_url: imageUrl,
          pregnancy_details: analysis.pregnancyDetails,
          analysis_date: analysis.analysisDate,
          created_at: new Date().toISOString(),
          gestational_week: gestationalWeek,
          study_date: new Date().toISOString()
        }
      ]);

    if (error) {
      console.error('Database insert error:', error);
      throw new Error('Error saving analysis: ' + error.message);
    }

    console.log('✅ Analysis saved successfully');
  } catch (error) {
    console.error('Save analysis error:', error);
    throw error;
  }
}

export async function deleteAnalysis(id: string) {
  try {
    const { data: { user }, error: userError } = await supabase.auth.getUser();
    
    if (userError) {
      throw new Error('Authentication error: ' + userError.message);
    }
    
    if (!user) {
      throw new Error('User not authenticated');
    }

    // First get the analysis to get the image URL
    const { data: analysis, error: fetchError } = await supabase
      .from('analysis_results')
      .select('image_url')
      .eq('id', id)
      .eq('user_id', user.id)
      .single();

    if (fetchError) {
      console.error('Fetch error:', fetchError);
      throw new Error('Error fetching analysis: ' + fetchError.message);
    }

    // Delete the analysis from the database
    const { error: deleteError } = await supabase
      .from('analysis_results')
      .delete()
      .eq('id', id)
      .eq('user_id', user.id);

    if (deleteError) {
      console.error('Delete error:', deleteError);
      throw new Error('Error deleting analysis: ' + deleteError.message);
    }

    // If the image is stored in Supabase Storage, delete it
    if (analysis?.image_url?.includes(supabaseUrl)) {
      const path = new URL(analysis.image_url).pathname.split('/').pop();
      if (path) {
        const { error: storageError } = await supabase.storage
          .from('images')
          .remove([`ultrasounds/${path}`]);

        if (storageError) {
          console.error('Error deleting image from storage:', storageError);
        }
      }
    }

    console.log('✅ Analysis deleted successfully');
  } catch (error) {
    console.error('Delete analysis error:', error);
    throw error;
  }
}

export async function getUserAnalyses() {
  try {
    const { data: { user }, error: userError } = await supabase.auth.getUser();
    
    if (userError) {
      throw new Error('Authentication error: ' + userError.message);
    }
    
    if (!user) {
      throw new Error('User not authenticated');
    }

    console.log('📊 Fetching analyses for user:', user.id);

    const { data, error } = await supabase
      .from('analysis_results')
      .select('*')
      .eq('user_id', user.id)
      .order('study_date', { ascending: false });

    if (error) {
      console.error('Database fetch error:', error);
      throw new Error('Error fetching analyses: ' + error.message);
    }

    console.log('✅ Fetched', data?.length || 0, 'analyses');

    return data.map(analysis => ({
      ...analysis,
      analysisDate: analysis.analysis_date,
      imageUrl: analysis.image_url,
      id: analysis.id,
      gestationalWeek: analysis.gestational_week,
      studyDate: analysis.study_date
    }));
  } catch (error) {
    console.error('Get user analyses error:', error);
    throw error;
  }
}

export async function getPregnancyProgress() {
  try {
    if (!supabase) {
      throw new Error('Supabase not configured');
    }

    const { data: { user }, error: userError } = await supabase.auth.getUser();
    
    if (userError) {
      throw new Error('Authentication error: ' + userError.message);
    }
    
    if (!user) {
      throw new Error('User not authenticated');
    }

    const { data, error } = await supabase
      .from('analysis_results')
      .select('gestational_week, study_date, diagnosis, findings')
      .eq('user_id', user.id)
      .order('study_date', { ascending: true });

    if (error) {
      console.error('Pregnancy progress fetch error:', error);
      throw new Error('Error fetching pregnancy progress: ' + error.message);
    }

    return data;
  } catch (error) {
    console.error('Get pregnancy progress error:', error);
    throw error;
  }
}