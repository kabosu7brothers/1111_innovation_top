import { createClient } from 'https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/+esm';

const SUPABASE_URL = 'https://sdorkxwgzdynyjnkmpzi.supabase.co'; // 自分のURL
const SUPABASE_ANON_KEY = 'sb_publishable_Mttjc-U-xVtUP9hYBblLdA_jQpHrUUN'; // 自分のAnon Key
const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

// 読み込んだ質問一覧
let allQuestions = [];

// 検索条件に一致する質問を一覧表示
function renderQuestions(searchTerm = '') {
  const list = document.getElementById('question-list');
  const normalizedTerm = searchTerm.trim().toLocaleLowerCase();

  // 検索単語でフィルタ済みの質問一覧
  const filteredQuestions = allQuestions.filter(q => {
    const title = (q.title ?? '').toLocaleLowerCase();
    const body = (q.body ?? '').toLocaleLowerCase();
    return title.includes(normalizedTerm) || body.includes(normalizedTerm);
  });

  list.innerHTML = ''; // 質問カードを全部消す

  // 検索結果がなければメッセージ出す
  if (filteredQuestions.length === 0) {
    const emptyMessage = document.createElement('p');
    emptyMessage.classList.add('question-empty-state');
    emptyMessage.textContent = normalizedTerm ? '一致する話題が見つかりませんでした。' : 'まだ話題がありません。';
    list.appendChild(emptyMessage);
    return;
  }

  // 質問カードを作成
  // 質問読み込んだ後のカード作成部分でも同じような処理してるから、function作ってやってもいいかも。
  filteredQuestions.forEach(q => {
    const div = document.createElement('div');
    div.classList.add('question-card');

    const titleLink = document.createElement('a');
    titleLink.href = `../question/?id=${encodeURIComponent(q.id)}`;
    titleLink.classList.add('question-title');
    titleLink.textContent = q.title ?? '';

    const asker = document.createElement('p');
    asker.classList.add('asker');
    asker.textContent = `投稿者: ${q.asker ?? ''}`;

    div.append(titleLink, asker);
    list.appendChild(div);
  });
}

// 質問一覧読み込み
async function loadQuestions() {
  const list = document.getElementById('question-list');
  list.innerHTML = '';
  
  // 質問を読み込み中...のカード
  const loadingCard = document.createElement('div');
  loadingCard.classList.add('question-loading-card');
  loadingCard.textContent = '質問を読み込み中...';
  list.appendChild(loadingCard);

  const { data, error } = await supabase
    .from('questions')
    .select('*')
    .order('created_at', { ascending: false });
      
  if (error) {
    console.error(error);
    loadingCard.textContent = '質問の読み込み中にエラーが発生しました。ページを再読み込みしてください。';
    return;
  }

  allQuestions = data ?? [];
  renderQuestions(document.getElementById('question-search')?.value ?? '');
}

// 質問投稿
async function postQuestion() {
  const title = document.getElementById('question-title').value.trim();
  const body = document.getElementById('question-body').value.trim();
  const asker = document.getElementById('asker-name').value.trim();
  if (!title || !body || !asker) return alert("全て入力してください");

  const { error } = await supabase
    .from('questions')
    .insert([{ title, body, asker }]);

  if (error) console.error(error);
  else loadQuestions();
}

// 質問詳細表示
async function loadQuestionDetail() {
  const params = new URLSearchParams(window.location.search);
  const id = params.get('id');
  if (!id) return;

  const { data, error } = await supabase
    .from('questions')
    .select('*')
    .eq('id', id)
    .single();

  if (error) return console.error(error);

  const detailDiv = document.getElementById('question-detail');
  detailDiv.classList.add('question-card');
  detailDiv.innerHTML =
    `<h1>${data.title}</h1><p>${data.body}</p><p>投稿者: ${data.asker}</p>`;

  loadAnswers(id);
}

// 回答一覧表示
async function loadAnswers(questionId) {
  const { data, error } = await supabase
    .from('answers')
    .select('*')
    .eq('question_id', questionId)
    .order('created_at', { ascending: true });

  if (error) return console.error(error);

  const list = document.getElementById('answer-list');
  list.innerHTML = '';
  data.forEach(a => {
     const div = document.createElement('div');
  div.classList.add('answer-card');
  div.innerHTML = `
    <p>${a.body}</p>
    <p class="responder">回答者: ${a.responder}</p>
  `;
  list.appendChild(div);
});
}

// 回答投稿
async function postAnswer() {
  const params = new URLSearchParams(window.location.search);
  const questionId = params.get('id');
  const body = document.getElementById('answer-body').value.trim();
  const responder = document.getElementById('responder-name').value.trim();
  if (!body || !responder) return alert("全て入力してください");

  const { error } = await supabase
    .from('answers')
    .insert([{ question_id: questionId, body, responder }]);

  if (error) console.error(error);
  else loadAnswers(questionId);
}

// ページ判定
if (document.getElementById('question-list')) {
  loadQuestions();
  document.getElementById('question-search').addEventListener('input', event => {
    renderQuestions(event.target.value);
  });
  document.getElementById('post-question').addEventListener('click', postQuestion);
}
if (document.getElementById('question-detail')) {
  loadQuestionDetail();
  document.getElementById('post-answer').addEventListener('click', postAnswer);
}
