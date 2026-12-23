import { createClient } from 'https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/+esm';

const SUPABASE_URL = 'https://sdorkxwgzdynyjnkmpzi.supabase.co'; // 自分のURL
const SUPABASE_ANON_KEY = 'sb_publishable_Mttjc-U-xVtUP9hYBblLdA_jQpHrUUN'; // 自分のAnon Key
const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

// 質問一覧表示
async function loadQuestions() {
  const list = document.getElementById('question-list');
  list.innerHTML = '';
  
  // 質問を読み込み中...のカード
  const loadingCard = document.createElement('div');
  loadingCard.classList.add('question-loading-card');
  loadingCard.innerHTML = `
      <p>質問を読み込み中...</p>
    `;
  list.appendChild(loadingCard);

  const { data, error } = await supabase
    .from('questions')
    .select('*')
    .order('created_at', { ascending: false });
      
  if (error){
    console.error(error);
    loadingCard.innerHTML = `
      <p>質問の読み込み中にエラーが発生しました。<br/>ページを再読み込みしてください。<br/>エラー: ${error.message}</p>
    `;
    return;
  }
  
  loadingCard.remove(); // 読み込み中カードを削除
  
  data.forEach(q => {
    const div = document.createElement('div');
    div.classList.add('question-card');
    div.innerHTML = `
      <a href="../question/?id=${q.id}" class="question-title">${q.title}</a>
      <p class="asker">投稿者: ${q.asker}</p>
    `;
    list.appendChild(div);
  });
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
  const detailDiv = document.getElementById('question-detail');
  detailDiv.classList.add('question-card');

  const params = new URLSearchParams(window.location.search);
  const id = params.get('id');
  if (!id) return; // idなければ早期リターン

  // 質問を読み込み中...のカード
  const loadingCard = document.createElement('div');
  loadingCard.classList.add('question-loading-card');
  loadingCard.innerHTML = `
      <p>質問の詳細を読み込み中...</p>
    `;
  detailDiv.appendChild(loadingCard);

  const { data, error } = await supabase
    .from('questions')
    .select('*')
    .eq('id', id)
    .single();

  if (error) return console.error(error);

  detailDiv.innerHTML =
    `<h1>${data.title}</h1><p>${data.body}</p><p>投稿者: ${data.asker}</p>`;

  loadAnswers(id);
}

// 回答一覧表示
async function loadAnswers(questionId) {
  const list = document.getElementById('answer-list');
  list.innerHTML = '';

  // 質問を読み込み中...のカード
  const loadingCard = document.createElement('div');
  loadingCard.classList.add('question-loading-card');
  loadingCard.innerHTML = `
    <p>質問の回答を読み込み中...</p>
  `;
  list.appendChild(loadingCard);


  const { data, error } = await supabase
    .from('answers')
    .select('*')
    .eq('question_id', questionId)
    .order('created_at', { ascending: true });

  if (error) return console.error(error);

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
  document.getElementById('post-question').addEventListener('click', postQuestion);
}
if (document.getElementById('question-detail')) {
  loadQuestionDetail();
  document.getElementById('post-answer').addEventListener('click', postAnswer);
}
