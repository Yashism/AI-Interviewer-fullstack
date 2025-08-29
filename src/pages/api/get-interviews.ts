import { NextApiRequest, NextApiResponse } from 'next';
import { createServerSupabaseClient } from '../../lib/supabase';
import { getAuth } from '@clerk/nextjs/server';

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== 'GET') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    const { userId } = getAuth(req);

    if (!userId) {
      return res.status(401).json({ error: 'Unauthorized' });
    }

    const supabase = createServerSupabaseClient();

    const { data: interviews, error } = await supabase
      .from('interviews')
      .select(`
        id,
        title,
        job_position,
        company_name,
        status,
        duration,
        created_at
      `)
      .eq('user_id', userId)
      .order('created_at', { ascending: false });

    if (error) {
      console.error('Supabase error:', error);
      return res.status(500).json({ error: 'Failed to fetch interviews' });
    }

    // Transform snake_case to camelCase for frontend compatibility
    const transformedInterviews = interviews.map(interview => ({
      id: interview.id,
      title: interview.title,
      jobPosition: interview.job_position,
      companyName: interview.company_name,
      status: interview.status,
      duration: interview.duration,
      createdAt: interview.created_at,
    }));

    res.status(200).json({ interviews: transformedInterviews });
  } catch (error) {
    console.error('Error fetching interviews:', error);
    res.status(500).json({ error: 'Failed to fetch interviews' });
  }
}