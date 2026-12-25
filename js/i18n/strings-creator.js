'use strict';
/* 2026-12-25：創作者介面、聊天室包起來的提醒（順序：英、韓、日） */
Object.assign(I18N_DICT,{
'創作者介面':['Creator page','크리에이터 페이지','クリエイターページ'],
'更新紀錄':['Changelog','업데이트 기록','更新履歴'],
'四個頁面各自獨立：code、復原紀錄、存檔都分開（Alt+1/2/3/4 切換）':['Four separate pages: code, undo history and saves are kept apart (Alt+1/2/3/4 to switch)','네 페이지는 서로 독립: 코드, 되돌리기, 저장이 따로 (Alt+1/2/3/4로 전환)','4 つのページは独立：コード・履歴・保存は別々（Alt+1/2/3/4 で切替）'],
'開新分頁查詢四個地方的黑白名單（會帶上目前的語言和深淺）':['Open the allowlist for all four places in a new tab (keeps your language and theme)','네 위치의 허용 목록을 새 탭에서 열기 (현재 언어와 테마 유지)','4 か所の許可リストを新しいタブで開く（言語とテーマを引き継ぐ）'],
'在這裡貼上或編寫個人簡介、貼文用的 HTML…':['Paste or write HTML for your profile or posts here…','프로필 소개나 게시글용 HTML을 여기에 붙여넣거나 작성…','自己紹介・投稿用の HTML をここに貼り付け、または記入…'],
'創作者介面：外觀和動畫都寫在 style，圖片用 img；簡介上限 10,000 字，貼文上限 2,000 字':['Creator page: write looks and animations in style, use img for pictures; profile up to 10,000 characters, posts up to 2,000','크리에이터 페이지: 모양과 애니메이션은 style에, 이미지는 img로; 소개 최대 10,000자, 게시글 최대 2,000자','クリエイターページ：見た目とアニメーションは style、画像は img。自己紹介は 10,000 字、投稿は 2,000 字まで'],
'聊天室：多行 HTML 要用 ``` 或 ~~~ 包起來；a、img、style 會被刪，圖片自動轉背景圖':['Chat: wrap multi-line HTML in ``` or ~~~; a, img and style are removed, images become backgrounds automatically','채팅: 여러 줄 HTML은 ``` 또는 ~~~로 감싸기; a, img, style은 삭제되고 이미지는 배경으로 자동 변환','チャット：複数行の HTML は ``` か ~~~ で囲む。a・img・style は削除、画像は背景画像に自動変換'],
'用 ``` 包起來':['Wrap in ```','```로 감싸기','``` で囲む'],
'改成 style 寫法':['Convert to style','style로 변환','style に変換'],
'個人簡介的文字超過 10,000 字，存不進去':['The profile text is over 10,000 characters and can’t be saved','소개 글이 10,000자를 넘어 저장할 수 없음','自己紹介の文字が 10,000 字を超えていて保存できない'],
'原始碼超過 64,000 字元，存不進去':['The source is over 64,000 characters and can’t be saved','소스 코드가 64,000자를 넘어 저장할 수 없음','ソースが 64,000 文字を超えていて保存できない']
});
Object.assign(I18N_HTML,{
'<b>已用 ``` 包起來</b>':['<b>Wrapped in ```</b>','<b>```로 감쌌음</b>','<b>``` で囲んだ</b>'],
'<b>已改成 style 寫法</b>':['<b>Converted to style</b>','<b>style로 변환함</b>','<b>style に変換した</b>'],
'<b>已插入</b>到頁尾':['<b>Inserted</b> at the end','맨 끝에 <b>삽입</b>함','末尾に<b>挿入</b>した'],
'角色介面的部件都能用：動畫會自動改成 style 寫法，背景圖會自動改成 <b>img</b>。':['All character page parts work here: animations are converted to style and background images to <b>img</b> automatically.','캐릭터 소개의 부품을 모두 쓸 수 있음: 애니메이션은 style로, 배경 이미지는 <b>img</b>로 자동 변환.','キャラ紹介のパーツはすべて使える。アニメーションは style に、背景画像は <b>img</b> に自動変換。'],
'多行的 HTML 沒有包起來：每個換行都會變成 <code>&lt;br&gt;</code>，版面會多出空行，SVG 會消失 <button class="mbtn wfix" data-fix="fence">用 ``` 包起來</button>':[
 'Multi-line HTML isn’t wrapped: every line break becomes <code>&lt;br&gt;</code>, adding blank lines and making SVG disappear <button class="mbtn wfix" data-fix="fence">Wrap in ```</button>',
 '여러 줄 HTML을 감싸지 않음: 줄바꿈마다 <code>&lt;br&gt;</code>이 되어 빈 줄이 생기고 SVG가 사라짐 <button class="mbtn wfix" data-fix="fence">```로 감싸기</button>',
 '複数行の HTML が囲まれていない：改行がすべて <code>&lt;br&gt;</code> になり、空行が増え、SVG が消える <button class="mbtn wfix" data-fix="fence">``` で囲む</button>'],
'沒有包起來的 HTML 裡有 <code>"</code> 或 <code>*</code>，內容會從那裡被切開 <button class="mbtn wfix" data-fix="fence">用 ``` 包起來</button>':[
 'Unwrapped HTML contains <code>"</code> or <code>*</code>, so it gets split there <button class="mbtn wfix" data-fix="fence">Wrap in ```</button>',
 '감싸지 않은 HTML에 <code>"</code> 또는 <code>*</code>가 있어 그 자리에서 나뉨 <button class="mbtn wfix" data-fix="fence">```로 감싸기</button>',
 '囲まれていない HTML に <code>"</code> か <code>*</code> があり、そこで分割される <button class="mbtn wfix" data-fix="fence">``` で囲む</button>'],
'style 裡的 <code>url()</code> 在創作者介面會被<b>刪除</b>，圖片改用 <code>&lt;img&gt;</code> 放':[
 '<code>url()</code> in style is <b>removed</b> on the creator page; use <code>&lt;img&gt;</code> for pictures',
 'style의 <code>url()</code>은 크리에이터 페이지에서 <b>삭제</b>됨, 이미지는 <code>&lt;img&gt;</code>로',
 'style の <code>url()</code> はクリエイターページで<b>削除</b>される。画像は <code>&lt;img&gt;</code> で置く'],
'動畫 class 在創作者介面<b>不會動</b>，要寫在 style 裡 <button class="mbtn wfix" data-fix="anim">改成 style 寫法</button>':[
 'Animation classes <b>don’t work</b> on the creator page; write them in style <button class="mbtn wfix" data-fix="anim">Convert to style</button>',
 '애니메이션 class는 크리에이터 페이지에서 <b>움직이지 않음</b>, style에 작성 <button class="mbtn wfix" data-fix="anim">style로 변환</button>',
 'アニメーションの class はクリエイターページでは<b>動かない</b>。style に書く <button class="mbtn wfix" data-fix="anim">style に変換</button>']
});
I18N_PAT.unshift([/^這些 class 在創作者介面沒有效果，請改用 style：<code>(.+)<\/code>$/,'These classes do nothing on the creator page; use style instead: <code>{1}</code>','이 class는 크리에이터 페이지에서 효과가 없음, style 사용: <code>{1}</code>','これらの class はクリエイターページでは効かない。style を使う：<code>{1}</code>']);
