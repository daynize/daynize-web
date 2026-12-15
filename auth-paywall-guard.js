import { checkIsPaidUser, rememberMembershipEmail } from './membership-status.js';

const API_BASE = (() => {
    // 운영 도메인(www.daynize.co.kr 등)은 항상 운영 API. 로컬(localhost/127.0.0.1, Live Server :5500 등)도
    // 기본은 운영 API라 로컬 백엔드(:8081)를 안 켜도 로그인 버튼이 연결 거부 없이 동작한다.
    // 로컬 백엔드로 테스트하려면 주소 뒤에 ?api=local (다시 운영으로는 ?api=prod) — 브라우저에 기억된다.
    const prodApi = 'https://api.daynize.co.kr';
    const { hostname, port, origin, search } = window.location;
    if (!['localhost', '127.0.0.1'].includes(hostname)) return prodApi;
    if (port === '8081') return origin;
    let mode = null;
    try {
        mode = new URLSearchParams(search).get('api');
        if (mode === 'local' || mode === 'prod') localStorage.setItem('daynize:api', mode);
        else mode = localStorage.getItem('daynize:api');
    } catch { /* storage may be unavailable */ }
    return mode === 'local' ? `http://${hostname}:8081` : prodApi;
})();
export async function getAccessState(apiBase = API_BASE) {
    const response = await fetch(`${apiBase}/api/auth/me`, { credentials: 'include', cache: 'no-store' });
    const body = response.ok ? await response.json().catch(() => ({})) : {};
    rememberMembershipEmail(body?.email || body?.user?.email);
    return { loggedIn: body?.loggedIn === true, isPaid: checkIsPaidUser(body), user: body?.user || body };
}

function openAuthModal() {
    const dialog = document.querySelector('#login-dialog');
    if (dialog instanceof HTMLDialogElement && !dialog.open) dialog.showModal();
    window.dispatchEvent(new CustomEvent('daynize:auth-required'));
}

function openPayModal() {
    const dialog = document.querySelector('#login-dialog');
    if (dialog instanceof HTMLDialogElement && dialog.open) dialog.close();
    window.dispatchEvent(new CustomEvent('daynize:payment-required'));
    const register = document.querySelector('#register');
    if (register) {
        history.pushState(history.state, '', '#register');
        register.scrollIntoView({ behavior: 'smooth', block: 'start' });
    } else {
        const target = new URL('/?checkout=required#register', location.origin);
        target.searchParams.set('return_to', `${location.pathname}${location.search}${location.hash}`);
        location.assign(target.href);
    }
}

/** 권한 검사는 페이지 진입이 아니라 명시적인 보호 액션 직전에만 실행합니다. */
export async function requireActionAccess(apiBase = API_BASE) {
    try {
        const access = await getAccessState(apiBase);
        if (access.isPaid) return true;
        if (access.loggedIn) openPayModal();
        else openAuthModal();
    } catch {
        openAuthModal();
    }
    return false;
}

globalThis.daynizeAccess = Object.freeze({ getAccessState, requireActionAccess });
