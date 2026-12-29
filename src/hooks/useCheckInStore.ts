import { useCallback, useEffect, useState } from 'react';

export type VisitStatus = 'none' | 'visited' | 'wishlist';

export interface CheckInRecord {
  status: VisitStatus;
  visitedDate?: string;
  note?: string;
  updatedAt: number;
}

export type CheckInMap = Record<string, CheckInRecord>;

const STORAGE_KEY = 'ancient_arch_checkins_v1';

export function useCheckInStore() {
  const [records, setRecords] = useState<CheckInMap>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && typeof parsed === 'object') return parsed;
      }
    } catch {
      // ignore corrupted storage
    }
    return {};
  });

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(records));
    } catch {
      // ignore quota errors
    }
  }, [records]);

  const setStatus = useCallback((siteId: string, status: VisitStatus) => {
    setRecords((prev) => {
      const existing = prev[siteId];
      if (status === 'none') {
        const next = { ...prev };
        if (existing?.note) {
          next[siteId] = { ...existing, status: 'none', updatedAt: Date.now() };
        } else {
          delete next[siteId];
        }
        return next;
      }
      const today = new Date().toISOString().slice(0, 10);
      return {
        ...prev,
        [siteId]: {
          status,
          visitedDate: status === 'visited' ? (existing?.visitedDate || today) : existing?.visitedDate,
          note: existing?.note || '',
          updatedAt: Date.now(),
        },
      };
    });
  }, []);

  const updateDetails = useCallback((siteId: string, patch: { visitedDate?: string; note?: string }) => {
    setRecords((prev) => {
      const existing = prev[siteId] || { status: 'none' as VisitStatus, updatedAt: Date.now() };
      return {
        ...prev,
        [siteId]: {
          ...existing,
          ...patch,
          updatedAt: Date.now(),
        },
      };
    });
  }, []);

  const exportBackup = useCallback(() => {
    const payload = {
      app: 'ancient-arch-map',
      version: 1,
      exportedAt: new Date().toISOString(),
      records,
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `古建寻访足迹-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  }, [records]);

  const importBackup = useCallback((file: File): Promise<number> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => {
        try {
          const data = JSON.parse(String(reader.result));
          const incoming: CheckInMap = data?.records && typeof data.records === 'object' ? data.records : data;
          if (!incoming || typeof incoming !== 'object') {
            throw new Error('无效的备份文件格式');
          }
          let count = 0;
          const cleaned: CheckInMap = {};
          for (const [k, v] of Object.entries(incoming)) {
            if (v && typeof v === 'object' && ['none', 'visited', 'wishlist'].includes((v as CheckInRecord).status)) {
              cleaned[k] = v as CheckInRecord;
              if ((v as CheckInRecord).status !== 'none') count++;
            }
          }
          setRecords((prev) => ({ ...prev, ...cleaned }));
          resolve(count);
        } catch (err) {
          reject(err);
        }
      };
      reader.onerror = () => reject(new Error('读取文件失败'));
      reader.readAsText(file);
    });
  }, []);

  return {
    records,
    setStatus,
    updateDetails,
    exportBackup,
    importBackup,
  };
}
