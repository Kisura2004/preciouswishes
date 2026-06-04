import React, { useState, useEffect } from 'react';
import { Mail, Clock, Trash2, Send, CheckCircle, RefreshCw, Eye, X, Moon, Sparkles } from 'lucide-react';
import { ScheduledCard } from '../types';

interface SchedulesLogProps {
  onBackToStudio: () => void;
  senderDefaultEmail?: string;
}

export default function SchedulesLog({ onBackToStudio, senderDefaultEmail = '' }: SchedulesLogProps) {
  const [schedules, setSchedules] = useState<ScheduledCard[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  
  // Immersive mock email reader state
  const [viewingEmailCard, setViewingEmailCard] = useState<ScheduledCard | null>(null);
  const [isRefreshing, setIsRefreshing] = useState(false);

  const fetchSchedules = async (quiet = false) => {
    if (!quiet) setIsLoading(true);
    else setIsRefreshing(true);
    setError(null);
    try {
      const response = await fetch('/api/schedules');
      if (response.ok) {
        const data = await response.json();
        // Sort newest first
        const sortedData = data.sort(
          (a: any, b: any) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
        );
        setSchedules(sortedData);
      } else {
        throw new Error('Server returned unsuccessful code');
      }
    } catch (err: any) {
      console.warn('API database unreachable, using local storage schedules instead:', err);
      try {
        const localDataStr = localStorage.getItem('preciouswishes_local_schedules');
        if (localDataStr) {
          const localData = JSON.parse(localDataStr);
          const sorted = localData.sort(
            (a: any, b: any) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
          );
          setSchedules(sorted);
        } else {
          setSchedules([]);
        }
      } catch (localErr) {
        console.error('Failed to read from local storage:', localErr);
        setSchedules([]);
      }
    } finally {
      setIsLoading(false);
      setIsRefreshing(false);
    }
  };

  useEffect(() => {
    fetchSchedules();

    const handleSchedulesUpdateEvent = () => {
      fetchSchedules(true); // Quiet refresh
    };

    window.addEventListener('preciouswishes_schedules_updated', handleSchedulesUpdateEvent);
    return () => {
      window.removeEventListener('preciouswishes_schedules_updated', handleSchedulesUpdateEvent);
    };
  }, []);

  // Cancel / Delete a schedule
  const handleCancel = async (id: string) => {
    if (!confirm('Are you sure you want to cancel and delete this scheduled greeting card send?')) return;
    try {
      const response = await fetch(`/api/schedule/${id}/cancel`, { method: 'POST' });
      if (response.ok) {
        fetchSchedules(true);
        return;
      }
      throw new Error();
    } catch (err) {
      console.warn("API offline. Deleting item from client-side local storage:", err);
      try {
        const localDataStr = localStorage.getItem('preciouswishes_local_schedules');
        if (localDataStr) {
          const localData = JSON.parse(localDataStr) as ScheduledCard[];
          const updated = localData.filter((x: any) => x.id !== id);
          localStorage.setItem('preciouswishes_local_schedules', JSON.stringify(updated));
          
          const sorted = updated.sort(
            (a: any, b: any) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
          );
          setSchedules(sorted);
        }
      } catch (localErr) {
        console.error(localErr);
      }
    }
  };

  // Simulate instant send logic
  const handleSimulateSend = async (id: string) => {
    try {
      const response = await fetch(`/api/schedule/${id}/simulate-send`, { method: 'POST' });
      if (response.ok) {
        const data = await response.json();
        // Show simulated sent mail preview panel immediately
        setViewingEmailCard(data.updated);
        fetchSchedules(true);
        return;
      }
      throw new Error();
    } catch (err) {
      console.warn("API offline. Updating item send state inside browser local storage:", err);
      try {
        const localDataStr = localStorage.getItem('preciouswishes_local_schedules');
        if (localDataStr) {
          const localData = JSON.parse(localDataStr) as ScheduledCard[];
          const itemIndex = localData.findIndex((x: any) => x.id === id);
          if (itemIndex !== -1) {
            localData[itemIndex].status = 'sent';
            localStorage.setItem('preciouswishes_local_schedules', JSON.stringify(localData));
            setViewingEmailCard(localData[itemIndex]);
            
            const sorted = localData.sort(
              (a: any, b: any) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
            );
            setSchedules(sorted);
          }
        }
      } catch (localErr) {
        console.error(localErr);
      }
    }
  };

  // Format date helper
  const formatDate = (dateStr: string) => {
    try {
      const d = new Date(dateStr);
      return d.toLocaleString('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
      });
    } catch (e) {
      return dateStr;
    }
  };

  return (
    <div className="space-y-6 text-[#4b2a33]">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-pink-950 font-playfair animate-fadeIn">
            Schedules & Dispatch Center
          </h1>
          <p className="text-xs text-pink-800/80">
            Track queued emails, trigger simulated deliveries, and review what recipients see.
          </p>
        </div>

        <div className="flex gap-2">
          <button
            onClick={() => fetchSchedules(true)}
            disabled={isRefreshing}
            className="inline-flex items-center gap-1.5 rounded-full border border-pink-200 bg-white/80 px-4 py-2 text-xs font-semibold text-pink-905 hover:bg-pink-50 transition-colors cursor-pointer"
          >
            <RefreshCw size={13} className={isRefreshing ? 'animate-spin text-pink-600' : 'text-pink-600'} />
            <span>Refresh list</span>
          </button>
          
          <button
            onClick={onBackToStudio}
            className="rounded-full bg-pink-500 px-5 py-2 text-xs font-bold text-white hover:bg-pink-600 active:scale-95 transition-all shadow-sm cursor-pointer"
          >
            Create New Card +
          </button>
        </div>
      </div>

      {isLoading ? (
        <div className="flex h-64 flex-col items-center justify-center rounded-2xl border border-dashed border-pink-200 bg-white/40 backdrop-blur-md">
          <RefreshCw size={32} className="animate-spin text-pink-500 mb-3" />
          <p className="text-xs font-semibold text-pink-850">Scanning dispatch queries...</p>
        </div>
      ) : error ? (
        <div className="rounded-2xl border border-pink-500/20 bg-white/70 p-6 text-center max-w-xl mx-auto backdrop-blur-md shadow-sm">
          <p className="text-sm font-semibold text-pink-700 mb-2">Notice</p>
          <p className="text-xs text-pink-805 leading-relaxed mb-4">{error}</p>
          <button
            onClick={() => fetchSchedules()}
            className="rounded-xl bg-pink-100 border border-pink-200 px-4 py-2 text-xs font-bold text-pink-750 hover:bg-pink-200 transition-colors cursor-pointer"
          >
            Retry Database Connection
          </button>
        </div>
      ) : schedules.length === 0 ? (
        <div className="flex h-80 flex-col items-center justify-center rounded-3xl border border-pink-200 bg-white/50 backdrop-blur-md p-8 text-center shadow-sm">
          <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-pink-50 border border-pink-100 text-pink-600">
            <Mail size={24} />
          </div>
          <h3 className="text-base font-semibold text-pink-950 mb-1">No schedules scheduled today</h3>
          <p className="max-w-xs text-xs text-pink-800/85 leading-relaxed mb-5">
            You haven't scheduled any email greetings yet. Create a beautiful card, write a wish, and line them up!
          </p>
          <button
            onClick={onBackToStudio}
            className="rounded-xl border border-pink-200 bg-pink-100 px-4 py-2 text-xs font-bold text-pink-700 hover:bg-pink-150 transition-all active:scale-95 cursor-pointer"
          >
            Open Card Studio
          </button>
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {/* List of Schedules */}
          <div className="space-y-3.5">
            <h3 className="text-xs font-bold text-pink-800 uppercase tracking-widest pl-1">
              Active Queue / Dispatch Log ({schedules.length})
            </h3>
            
            <div className="max-h-[500px] overflow-y-auto space-y-3 pr-1">
              {schedules.map((item) => {
                const isSent = item.status === 'sent';
                return (
                  <div
                    key={item.id}
                    className={`rounded-2xl border backdrop-blur-md p-4 transition-all hover:shadow-md ${
                      isSent
                        ? 'border-pink-100 bg-white/40 opacity-70'
                        : 'border-pink-200/60 bg-white/80 hover:bg-white shadow-sm'
                    }`}
                  >
                    <div className="flex gap-3.5">
                      {/* Card Canvas preview / thumb */}
                      <button 
                        onClick={() => setViewingEmailCard(item)}
                        className="relative h-20 w-16 group flex-shrink-0 cursor-pointer overflow-hidden rounded-lg bg-[#faf6f0] border border-pink-100 shadow-sm"
                      >
                        {item.cardDataUrl ? (
                          <img
                            src={item.cardDataUrl}
                            alt="Greeting Layout"
                            className="h-full w-full object-cover transition-transform group-hover:scale-105"
                          />
                        ) : (
                          <div className="flex h-full w-full items-center justify-center text-xs text-pink-500">
                            Card
                          </div>
                        )}
                        <div className="absolute inset-0 flex items-center justify-center bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity">
                          <Eye size={12} className="text-white" />
                        </div>
                      </button>

                      {/* Details of Send */}
                      <div className="flex-1 min-w-0 space-y-1.5 text-pink-950">
                        <div className="flex items-start justify-between gap-2">
                          <span
                            className={`rounded-full px-2 py-0.5 text-[9px] font-bold uppercase tracking-wider ${
                              isSent
                                ? 'bg-emerald-100 text-emerald-800 border border-emerald-200'
                                : 'bg-pink-100 text-pink-800 border border-pink-200'
                            }`}
                          >
                            {isSent ? '✓ Sent & Delivered' : '🕒 Queued'}
                          </span>
                          
                          <span className="text-[10px] text-pink-800/60 font-mono">
                            ID: {item.id}
                          </span>
                        </div>

                        <h4 className="text-xs font-bold text-pink-950 line-clamp-1 font-playfair">
                          {item.subject}
                        </h4>

                        <div className="space-y-1 text-[11px] text-pink-900/80">
                          <p className="flex items-center gap-1.5 truncate">
                            <Mail size={12} className="shrink-0 text-pink-600/80" />
                            To: <strong className="text-pink-950 font-bold">{item.recipientEmail}</strong>
                          </p>
                          <p className="flex items-center gap-1.5">
                            <Clock size={12} className="shrink-0 text-pink-600/80" />
                            <span>
                              {isSent ? 'Delivered:' : 'Sends at:'}{' '}
                              <strong className="text-pink-950 font-bold">{formatDate(item.scheduledTime)}</strong>
                            </span>
                          </p>
                        </div>
                      </div>
                    </div>

                    {/* Action Panel within item */}
                    <div className="mt-3.5 flex items-center justify-between border-t border-pink-100 pt-3 text-[11px] font-semibold text-pink-900/80">
                      <span>Sender: {item.senderName}</span>
                      
                      <div className="flex gap-2">
                        {/* Simulate Dispatch Action */}
                        {!isSent && (
                          <button
                            onClick={() => handleSimulateSend(item.id)}
                            className="inline-flex items-center gap-1 rounded-lg bg-emerald-100 border border-emerald-200 px-2.5 py-1 text-emerald-800 hover:bg-emerald-200 transition-colors font-bold cursor-pointer"
                            title="Bypass waiting and send simulated email right away"
                          >
                            <Send size={11} />
                            <span>Dispatch Now 🚀</span>
                          </button>
                        )}
                        
                        <button
                          onClick={() => setViewingEmailCard(item)}
                          className="inline-flex items-center gap-1 rounded-lg bg-pink-50 border border-pink-100 px-2.5 py-1 text-pink-700 hover:bg-pink-100 transition-colors cursor-pointer font-bold"
                        >
                          <Eye size={11} />
                          <span>View Mail</span>
                        </button>

                        <button
                          onClick={() => handleCancel(item.id)}
                          className="rounded-lg p-1 text-rose-600 hover:bg-rose-50 hover:text-rose-700 transition-colors cursor-pointer"
                          title="Cancel/Delete scheduled card"
                        >
                          <Trash2 size={13} />
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Interactive Mailbox Preview Panel */}
          <div>
            <div className="sticky top-4 space-y-3">
              <h3 className="text-xs font-bold text-pink-805 uppercase tracking-widest pl-1">
                Recipient Mailbox Simulator (Interactive Viewer)
              </h3>

              {viewingEmailCard ? (
                <div className="overflow-hidden rounded-2xl border border-pink-200/60 bg-white/95 shadow-sm">
                  {/* Mailbox Header */}
                  <div className="border-b border-pink-100 bg-[#faf6f0] px-5 py-3 flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <div className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
                      <span className="text-[11px] font-bold text-pink-850 uppercase tracking-wider">
                        Virtual inbox connection
                      </span>
                    </div>
                    <button
                      onClick={() => setViewingEmailCard(null)}
                      className="rounded-full bg-pink-100 hover:bg-pink-200 p-1 text-pink-600 transition-colors cursor-pointer"
                    >
                      <X size={14} />
                    </button>
                  </div>

                  {/* Mail Reader Envelope Details */}
                  <div className="bg-white p-5 space-y-2 border-b border-pink-150 text-xs text-pink-900/80">
                    <div className="flex justify-between items-center text-[10px] text-pink-700">
                      <span>Subject:</span>
                      <span className="font-mono text-[9px] bg-pink-50 px-1.5 py-0.5 rounded text-pink-700 border border-pink-120">
                        {viewingEmailCard.status === 'sent' ? 'Status: DELIVERED' : 'Status: QUEUED'}
                      </span>
                    </div>
                    <h2 className="text-sm font-bold text-pink-950 mb-2 font-playfair">{viewingEmailCard.subject}</h2>
                    
                    <p className="text-pink-905">
                      From: <strong className="text-pink-950 font-bold">{viewingEmailCard.senderName}</strong>{' '}
                      <span className="text-pink-500 font-mono text-[10px]">&lt;{viewingEmailCard.senderEmail}&gt;</span>
                    </p>
                    <p className="text-pink-905">
                      To: <strong className="text-pink-950 font-bold">{viewingEmailCard.recipientEmail}</strong>
                    </p>
                    <p className="text-[10px] text-pink-600/70">
                      Sent Date: {viewingEmailCard.status === 'sent' ? 'Delivered just now' : `Scheduled for ${formatDate(viewingEmailCard.scheduledTime)}`}
                    </p>
                  </div>

                  {/* Simulated Mail Client Body */}
                  <div className="bg-[#faf6f1] p-6 max-h-[460px] overflow-y-auto">
                    <div className="mx-auto max-w-sm border border-pink-100 rounded-2xl bg-white p-6 text-center space-y-5 shadow-sm">
                      <div className="flex justify-center">
                        <span className="rounded-full bg-pink-100 border border-pink-200 p-2.5 text-pink-600">
                          <Sparkles size={22} className="animate-pulse" />
                        </span>
                      </div>
                      
                      <div className="space-y-1">
                        <h3 className="text-sm font-bold text-pink-950 font-playfair">
                          You received a premium greeting card!
                        </h3>
                        <p className="text-[11px] text-pink-850 leading-relaxed">
                          Dear loved one, <strong>{viewingEmailCard.senderName}</strong> has sent you a custom digital wish card crafted on PreciousWishes!
                        </p>
                      </div>

                      {/* Display rendered card */}
                      <div className="relative mx-auto max-w-xs overflow-hidden rounded-xl border border-pink-150 bg-white shadow-md">
                        {viewingEmailCard.cardDataUrl ? (
                          <img
                            src={viewingEmailCard.cardDataUrl}
                            alt="Rendered Greeting"
                            className="w-full object-contain"
                          />
                        ) : (
                          <div className="flex aspect-[4/3] w-full items-center justify-center bg-pink-50 text-pink-400 text-xs">
                            Card design snapshot rendering...
                          </div>
                        )}
                      </div>

                      <div className="rounded-xl bg-pink-50/50 p-3.5 text-[11px] text-pink-950 border border-pink-100 space-y-1">
                        <p className="font-bold text-pink-905">Sender's Personal Note:</p>
                        <p className="italic font-playfair">"This card was generated with extreme love and customized layout presets. Hope it brings a lovely smile to your day!"</p>
                      </div>

                      <div className="text-[10px] text-pink-500/80 border-t border-pink-100 pt-4">
                        Sent securely through the PreciousWishes automated cloud server.
                      </div>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="flex h-[360px] flex-col items-center justify-center rounded-2xl border border-pink-150 bg-white/70 p-8 text-center text-pink-700/80 shadow-sm">
                  <div className="mb-3 rounded-full bg-pink-50 p-2.5 text-pink-500 border border-pink-10 border-pink-200/60">
                    <Eye size={20} />
                  </div>
                  <h4 className="text-xs font-bold text-pink-950 font-playfair animate-pulse">Ready to Inspect Mail</h4>
                  <p className="max-w-xs text-[11px] text-pink-800/80 leading-relaxed mt-1">
                    Select a scheduled item on the left or click "View Mail" to inspect its actual layout within the receiver's inbox envelope.
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
