// ===== 嘟嘟噜噜云端微应用桥接 =====

export function isInsideDuduLulu() {
  return typeof window !== 'undefined' && typeof window.dlFetch === 'function';
}

export function buildChatPayload(reportText) {
  return {
    client_msg_id: `snowmen_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
    msg_type: 'text',
    content: String(reportText || '').trim(),
  };
}

function fallbackCopyText(text) {
  try {
    if (typeof document === 'undefined') return false;
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.setAttribute('readonly', '');
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    ta.style.left = '-9999px';
    document.body.appendChild(ta);
    ta.select();
    const ok = document.execCommand('copy');
    document.body.removeChild(ta);
    return Boolean(ok);
  } catch {
    return false;
  }
}

export async function shareReport(reportText) {
  const clean = String(reportText || '').trim();
  if (!clean) return { ok: false, mode: 'none', error: '战报内容为空' };

  if (isInsideDuduLulu()) {
    try {
      const payload = buildChatPayload(clean);
      const res = await window.dlFetch('/api/messages', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      if (!res || !res.ok) {
        const errText = res && typeof res.text === 'function' ? await res.text().catch(() => '') : '';
        return { ok: false, mode: 'dudululu', error: errText || `发送失败（HTTP ${res?.status ?? '?'}）` };
      }
      return { ok: true, mode: 'dudululu' };
    } catch (e) {
      return { ok: false, mode: 'dudululu', error: e?.message || '网络请求失败' };
    }
  }

  if (typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
    try {
      await navigator.clipboard.writeText(clean);
      return { ok: true, mode: 'clipboard' };
    } catch {
      // fall through
    }
  }

  if (fallbackCopyText(clean)) {
    return { ok: true, mode: 'clipboard' };
  }
  return { ok: false, mode: 'clipboard', error: '当前环境不支持自动复制，请长按文本复制。' };
}
