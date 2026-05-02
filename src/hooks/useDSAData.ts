import { useState, useEffect, useCallback } from 'react';
import { supabase } from '../lib/supabase';
import type { Topic, Problem, UserProgress, ProgressStatus } from '../lib/supabase';

export function useDSAData(userId: string | null) {
  const [topics, setTopics] = useState<Topic[]>([]);
  const [problems, setProblems] = useState<Problem[]>([]);
  const [progress, setProgress] = useState<Record<string, UserProgress>>({});
  const [loading, setLoading] = useState(true);

  const fetchData = useCallback(async () => {
    setLoading(true);
    const [topicsRes, problemsRes] = await Promise.all([
      supabase.from('topics').select('*').order('order_index'),
      supabase.from('problems').select('*').order('order_index'),
    ]);

    if (topicsRes.data) setTopics(topicsRes.data);
    if (problemsRes.data) setProblems(problemsRes.data);

    if (userId) {
      const progressRes = await supabase
        .from('user_progress')
        .select('*')
        .eq('user_id', userId);
      if (progressRes.data) {
        const map: Record<string, UserProgress> = {};
        progressRes.data.forEach((p) => { map[p.problem_id] = p; });
        setProgress(map);
      }
    } else {
      setProgress({});
    }

    setLoading(false);
  }, [userId]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const updateProgress = async (
    problemId: string,
    fields: { status?: ProgressStatus; note?: string; starred?: boolean }
  ) => {
    if (!userId) return;

    const existing = progress[problemId];
    const updated = {
      user_id: userId,
      problem_id: problemId,
      status: existing?.status ?? null,
      note: existing?.note ?? '',
      starred: existing?.starred ?? false,
      ...fields,
      updated_at: new Date().toISOString(),
    };

    setProgress((prev) => ({
      ...prev,
      [problemId]: { ...prev[problemId], ...updated, id: prev[problemId]?.id ?? '' },
    }));

    if (existing) {
      await supabase
        .from('user_progress')
        .update(fields)
        .eq('user_id', userId)
        .eq('problem_id', problemId);
    } else {
      const { data } = await supabase
        .from('user_progress')
        .insert(updated)
        .select()
        .single();
      if (data) {
        setProgress((prev) => ({ ...prev, [problemId]: data }));
      }
    }
  };

  return { topics, problems, progress, loading, updateProgress };
}
