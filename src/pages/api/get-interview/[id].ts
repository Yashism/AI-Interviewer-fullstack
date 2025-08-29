import { NextApiRequest, NextApiResponse } from 'next';
import { createServerSupabaseClient } from '../../../lib/supabase';
import { getAuth } from '@clerk/nextjs/server';

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== 'GET') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    const { userId } = getAuth(req);
    const { id } = req.query;

    if (!userId) {
      return res.status(401).json({ error: 'Unauthorized' });
    }

    if (!id || typeof id !== 'string') {
      return res.status(400).json({ error: 'Invalid interview ID' });
    }

    const supabase = createServerSupabaseClient();

    const { data: interview, error } = await supabase
      .from('interviews')
      .select('*')
      .eq('id', id)
      .eq('user_id', userId)
      .single();

    if (error) {
      if (error.code === 'PGRST116') {
        return res.status(404).json({ error: 'Interview not found' });
      }
      console.error('Supabase error:', error);
      return res.status(500).json({ error: 'Failed to fetch interview' });
    }

    if (!interview) {
      return res.status(404).json({ error: 'Interview not found' });
    }

    // Transform snake_case to camelCase for frontend compatibility
    const transformedInterview = {
      id: interview.id,
      title: interview.title,
      jobPosition: interview.job_position,
      companyName: interview.company_name,
      jobDescription: interview.job_description,
      transcriptFile: interview.transcript_file,
      reportData: interview.report_data,
      emotionData: interview.emotion_data,
      avatarId: interview.avatar_id,
      voiceId: interview.voice_id,
      duration: interview.duration,
      status: interview.status,
      createdAt: interview.created_at,
      updatedAt: interview.updated_at,
      userId: interview.user_id,
    };

    res.status(200).json(transformedInterview);
  } catch (error) {
    console.error('Error fetching interview:', error);
    res.status(500).json({ error: 'Failed to fetch interview' });
  }
}