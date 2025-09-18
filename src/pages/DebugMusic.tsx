import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";

export default function DebugMusic() {
  const [rows, setRows] = useState<any[]>([]);
  const [taskId, setTaskId] = useState("");

  const refresh = async () => {
    const { data } = await supabase
      .from("songs")
      .select("id,title,audio_url,status,created_at")
      .order("created_at", { ascending: false })
      .limit(20);
    setRows(data || []);
  };

  useEffect(() => { refresh(); }, []);

  const storeNow = async () => {
    if (!taskId) return;
    const { data, error } = await supabase.functions.invoke("store-audio", { body: { jobId: taskId } });
    console.log("store-audio", data || error);
    await refresh();
  };

  return (
    <div className="p-6 space-y-4">
      <h1 className="text-xl font-semibold">Debug Music</h1>

      <div className="flex gap-2">
        <input 
          className="border p-2 rounded w-[420px]" 
          placeholder="Paste taskId" 
          value={taskId} 
          onChange={e => setTaskId(e.target.value)} 
        />
        <button 
          className="px-3 py-2 rounded bg-indigo-600 text-white" 
          onClick={storeNow}
        >
          Store by taskId
        </button>
        <button 
          className="px-3 py-2 rounded bg-slate-600 text-white" 
          onClick={refresh}
        >
          Refresh
        </button>
      </div>

      <pre className="text-xs bg-slate-900 text-slate-100 p-3 rounded overflow-auto h-[320px]">
        {JSON.stringify(rows, null, 2)}
      </pre>
    </div>
  );
}