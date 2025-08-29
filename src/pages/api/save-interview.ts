import { NextApiRequest, NextApiResponse } from 'next';
import { createServerSupabaseClient } from '../../lib/supabase';
import { getAuth } from '@clerk/nextjs/server';

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    const { userId } = getAuth(req);

    if (!userId) {
      return res.status(401).json({ error: 'Unauthorized' });
    }

    const {
      title,
      jobPosition,
      companyName,
      jobDescription,
      transcriptFile,
      reportData,
      emotionData,
      avatarId,
      voiceId,
      duration
    } = req.body;

    const supabase = createServerSupabaseClient();

    const { data: interview, error } = await supabase
      .from('interviews')
      .insert({
        title: title || `Interview for ${jobPosition || 'Position'} - ${new Date().toLocaleDateString()}`,
        job_position: jobPosition,
        company_name: companyName,
        job_description: jobDescription,
        transcript_file: transcriptFile,
        report_data: reportData,
        emotion_data: emotionData,
        avatar_id: avatarId,
        voice_id: voiceId,
        duration,
        status: 'completed',
        user_id: userId,
      })
      .select()
      .single();

    if (error) {
      console.error('Supabase error:', error);
      return res.status(500).json({ error: 'Failed to save interview' });
    }

    res.status(200).json({ 
      success: true, 
      interviewId: interview.id,
      interview 
    });
  } catch (error) {
    console.error('Error saving interview:', error);
    res.status(500).json({ error: 'Failed to save interview' });
  }
}