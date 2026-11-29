'use strict';

const userNameInput = document.getElementById('user-name');
const assessmentButton = document.getElementById('assessment');
const resultDivision = document.getElementById('result-area');
const tweetDivision = document.getElementById('tweet-area');

// Enterキーでも診断できるようにする
userNameInput.addEventListener('keydown', (event) => {
  if (event.key === 'Enter') {
    assessmentButton.click();
  }
});

assessmentButton.addEventListener('click', () => {
  const userName = userNameInput.value.trim();
  if (userName.length === 0) {
    // 名前が空のときは処理を終了する
    return;
  }

  // 診断結果表示エリアの作成（前回の結果をクリア）
  resultDivision.innerText = '';

  const headerDivision = document.createElement('div');
  headerDivision.setAttribute('class', 'card-header text-bg-primary');
  headerDivision.innerText = '診断結果';

  const bodyDivision = document.createElement('div');
  bodyDivision.setAttribute('class', 'card-body');

  const paragraph = document.createElement('p');
  paragraph.setAttribute('class', 'card-text');
  const result = assessment(userName);
  paragraph.innerText = result;
  bodyDivision.appendChild(paragraph);

  resultDivision.setAttribute('class', 'card');
  resultDivision.appendChild(headerDivision);
  resultDivision.appendChild(bodyDivision);

  // ツイートエリアの作成（前回のボタンをクリア）
  tweetDivision.innerText = '';

  const anchor = document.createElement('a');
  const hrefValue =
    'https://x.com/intent/tweet?button_hashtag=' +
    encodeURIComponent('あなたのいいところ') +
    '&ref_src=twsrc%5Etfw';

  anchor.setAttribute('href', hrefValue);
  anchor.setAttribute('class', 'twitter-hashtag-button');
  anchor.setAttribute('data-text', result);
  anchor.innerText = 'Tweet #あなたのいいところ';
  tweetDivision.appendChild(anchor);

  // 既存の widgets.js を読み直すことで、再診断時もボタン表示を反映させる
  const existingScript = document.querySelector(
    'script[src="https://platform.x.com/widgets.js"]'
  );
  if (existingScript) {
    existingScript.remove();
  }

  const script = document.createElement('script');
  script.setAttribute('src', 'https://platform.x.com/widgets.js');
  script.setAttribute('async', 'true');
  script.setAttribute('charset', 'utf-8');
  tweetDivision.appendChild(script);
});

const answers = [
  '###userName###のいいところは声です。###userName###の特徴的な声はみんなを惹きつけ、心に残ります。',
  '###userName###のいいところはまなざしです。###userName###に見つめられた人は、気になって仕方がないでしょう。',
  '###userName###のいいところは情熱です。###userName###の情熱に周りの人は感化されます。',
  '###userName###のいいところは厳しさです。###userName###の厳しさがものごとをいつも成功に導きます。',
  '###userName###のいいところは知識です。博識な###userName###を多くの人が頼りにしています。',
  '###userName###のいいところはユニークさです。###userName###だけのその特徴がみんなを楽しくさせます。',
  '###userName###のいいところは用心深さです。###userName###の洞察に、多くの人が助けられます。',
  '###userName###のいいところは見た目です。内側から溢れ出る###userName###の良さにみんなが気を惹かれます。',
  '###userName###のいいところは決断力です。###userName###がする決断にいつも助けられる人がいます。',
  '###userName###のいいところは思いやりです。###userName###に気をかけてもらった多くの人が感謝しています。',
  '###userName###のいいところは感受性です。###userName###が感じたことにみんなが共感し、わかりあうことができます。',
  '###userName###のいいところは節度です。強引すぎない###userName###の考えにみんなが感謝しています。',
  '###userName###のいいところは好奇心です。新しいことに向かっていく###userName###の心構えが多くの人に魅力的に映ります。',
  '###userName###のいいところは気配りです。###userName###の配慮が多くの人を救っています。',
  '###userName###のいいところはその全てです。ありのままの###userName###自身がいいところなのです。',
  '###userName###のいいところは自制心です。やばいと思ったときにしっかりと衝動を抑えられる###userName###が皆から評価されています。',
];

/**
 * 名前の文字列を渡すと診断結果を返す関数
 * @param {string} userName ユーザーの名前
 * @returns {string} 診断結果
 */
function assessment(userName) {
  let sumOfCharCode = 0;
  for (let i = 0; i < userName.length; i++) {
    sumOfCharCode = sumOfCharCode + userName.charCodeAt(i);
  }

  const index = sumOfCharCode % answers.length;
  let result = answers[index];

  result = result.replaceAll('###userName###', userName);
  return result;
}
