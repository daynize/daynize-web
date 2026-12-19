#!/bin/bash
# Cloudflare Pages 배포용: 정적 사이트에 실제로 필요한 파일만 /tmp에 모아서 그 디렉터리를
# 배포한다. 저장소 루트를 통째로 올리면 VIDEOS/, NEW BASIC COURSE MASTER/ 등 대용량 영상
# 폴더 때문에 Pages의 파일당 25MiB 제한에 걸린다(영상은 R2에서 서비스한다).
set -e
SRC="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
STAGE="/tmp/daynize-pages-deploy"
rm -rf "$STAGE"
mkdir -p "$STAGE"

# 정적 사이트 루트 파일
# _headers는 Cloudflare Pages가 산출물 루트에서 직접 읽는 설정 파일인데 이 목록에 빠져 있어서,
# 지금까지 단 한 번도 실제로 배포된 적이 없었다 — 그래서 _headers에 명시적으로 no-cache를
# 지정해 둔 spotlight-bar.css/membership-status.js 등도 실제로는 Pages 기본값(4시간 캐시)이
# 그대로 적용되고 있었다(curl -I로 cache-control: max-age=14400 확인). AI 음성 위젯 버튼
# 텍스트가 줄바꿈되는 버그를 세 번이나 고쳤는데도 계속 재발했던 근본 원인이 이거였다.
for f in index.html favicon.ico "DAYNIZE LOGO ONLY.png" admin-gate.css admin-gate.js \
         auth-paywall-guard.js membership-status.js media-url.js exit-quiz.css exit-quiz.js \
         notes.css notes.js pop-article.css courses.json robots.txt sitemap.xml CNAME \
         _headers verb-dictionary.css verb-dictionary.js verb-dictionary-data.mjs \
         verb-dictionary.html verb-dictionary-page.css verb-dictionary-page.js \
         nuance-expansion.html nuance-expansion-page.css nuance-expansion-page.js \
         nuance-expansion-data.mjs speaking-quiz.mjs speaking-quiz.css \
         home-verb-quiz.css home-verb-quiz.js \
         kitchen-english.html kitchen-english.css kitchen-english.js kitchen-english-data.mjs kitchen-icons.mjs nuance-icons.mjs \
         damage-english.html damage-english.css damage-english.js damage-english-data.mjs damage-icons.mjs site-subnav.css \
         lesson-page.mjs lesson-icon-kit.mjs repair-english.html repair-english.js repair-english-data.mjs repair-icons.mjs \
         medical-english.html medical-english.js medical-english-data.mjs medical-icons.mjs \
         emotion-english.html emotion-english.js emotion-english-data.mjs emotion-icons.mjs \
         adverb-english.html adverb-english.js adverb-english-data.mjs adverb-icons.mjs \
         functional-english.html functional-english.js functional-english-data.mjs functional-icons.mjs; do
  cp "$SRC/$f" "$STAGE/$f"
done

# 정적 자산 디렉터리 (영상 없는 것들만)
for d in landing admin-gate courses payment public IMAGE audio src data fonts; do
  mkdir -p "$STAGE/$d"
  rsync -a "$SRC/$d/" "$STAGE/$d/"
done

# AI 튜터/음성 위젯이 실제로 fetch하는 클라이언트 모듈만 (서버 코드·node_modules 제외)
mkdir -p "$STAGE/gemini-live-test"
for f in audio.mjs pcm-worklet.mjs live-service.mjs audio-engine.mjs ambient-orb.mjs \
         session-safety.mjs tutor-widget.mjs daynize-tutor.mjs voice-studio-live.mjs \
         lesson-context.mjs spotlight-bar.css runtime-config.json; do
  cp "$SRC/gemini-live-test/$f" "$STAGE/gemini-live-test/$f"
done

echo "스테이징 완료: $STAGE ($(find "$STAGE" -type f | wc -l)개 파일)"

cd "$SRC"
npx wrangler pages deploy "$STAGE" --project-name=daynize --branch=main --commit-dirty=true
