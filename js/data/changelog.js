'use strict';
/* 更新紀錄：最新的放最上面。更新公告和「更新紀錄」視窗都讀這一份。
   要發新公告：在最前面加一筆，id 不能和以前重複；翻譯寫在 CHANGELOG_TR（順序：英、韓、日）。 */
const CHANGELOG=[
 {id:'2026-12-25',date:'2026/12/25',
  greet:'聖誕快樂',   // 公告最上面的祝賀和裝飾；不要時刪掉這行
  intro:'新增創作者介面，聊天室預覽改成和鴨答一樣。',
  items:[
   ['創作者介面','新增分頁，用來排個人簡介和貼文'],
   ['聊天室','多行 HTML 要用 ``` 或 ~~~ 包起來，沒包會提醒並可一鍵包好'],
   ['SVG','沒包起來的多行 SVG 會消失，預覽現在看得出來'],
   ['動畫','創作者介面會自動改成 style 寫法'],
   ['更新紀錄','每次更新都會記在這裡']
  ]},
 {id:'2026-12-04',date:'2026/12/04',
  intro:'排版室跟上 CaveDuck，升級到 DOMPurify 3.4.17，聊天室新開放 8 個屬性：',
  items:[
   ['SVG','pointer-events、vector-effect、dominant-baseline、text-orientation'],
   ['MathML','columnalign、columnspacing'],
   ['HTML','command、commandfor']
  ]}
];
const CHANGELOG_TR={
 '聖誕快樂':['Merry Christmas','메리 크리스마스','メリークリスマス'],
 '更新內容':['What’s new','업데이트 내용','更新内容'],
 '更新紀錄':['Changelog','업데이트 기록','更新履歴'],
 '關閉':['Close','닫기','閉じる'],
 '新增創作者介面，聊天室預覽改成和鴨答一樣。':['New creator page tab, and the chat preview now matches CaveDuck.','크리에이터 페이지가 추가되고, 채팅 미리보기가 CaveDuck과 같아짐.','クリエイターページを追加。チャットのプレビューが CaveDuck と同じになった。'],
 '創作者介面':['Creator page','크리에이터 페이지','クリエイターページ'],
 '聊天室':['Chat','채팅','チャット'],
 '動畫':['Animations','애니메이션','アニメーション'],
 '新增分頁，用來排個人簡介和貼文':['New tab for laying out your profile and posts','프로필 소개와 게시글을 꾸미는 탭 추가','自己紹介と投稿を作るタブを追加'],
 '多行 HTML 要用 ``` 或 ~~~ 包起來，沒包會提醒並可一鍵包好':['Wrap multi-line HTML in ``` or ~~~; you get a reminder and a one-click fix','여러 줄 HTML은 ``` 또는 ~~~로 감싸기, 안 감싸면 알려 주고 한 번에 감쌀 수 있음','複数行の HTML は ``` か ~~~ で囲む。囲んでいないと知らせ、ワンクリックで囲める'],
 '沒包起來的多行 SVG 會消失，預覽現在看得出來':['Unwrapped multi-line SVG disappears, and the preview now shows it','감싸지 않은 여러 줄 SVG는 사라지며, 이제 미리보기에서 확인 가능','囲んでいない複数行の SVG は消える。プレビューで分かるようになった'],
 '創作者介面會自動改成 style 寫法':['Turned into style automatically on the creator page','크리에이터 페이지에서는 자동으로 style로 변환','クリエイターページでは自動で style に変換'],
 '每次更新都會記在這裡':['Every update is listed here','모든 업데이트를 여기에 기록','更新はすべてここに記録'],
 '排版室跟上 CaveDuck，升級到 DOMPurify 3.4.17，聊天室新開放 8 個屬性：':[
  'Layout Studio now matches CaveDuck with DOMPurify 3.4.17. Chat allows 8 more attributes:',
  '레이아웃 스튜디오가 CaveDuck에 맞춰 DOMPurify 3.4.17로 업그레이드되어 채팅에서 속성 8개가 새로 허용됨:',
  'レイアウト工房も CaveDuck に合わせて DOMPurify 3.4.17 に。チャットで属性が 8 つ使えるようになった：'],
 'pointer-events、vector-effect、dominant-baseline、text-orientation':['pointer-events, vector-effect, dominant-baseline, text-orientation','pointer-events, vector-effect, dominant-baseline, text-orientation','pointer-events、vector-effect、dominant-baseline、text-orientation'],
 'columnalign、columnspacing':['columnalign, columnspacing','columnalign, columnspacing','columnalign、columnspacing'],
 'command、commandfor':['command, commandfor','command, commandfor','command、commandfor']
};
