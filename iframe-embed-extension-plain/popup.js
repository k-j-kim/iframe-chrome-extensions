document.getElementById('loadBtn').addEventListener('click', () => {
  const url = document.getElementById('urlInput').value.trim();
  if (url) {
    document.getElementById('embedFrame').src = url;
  }
});

document.getElementById('urlInput').addEventListener('keydown', (e) => {
  if (e.key === 'Enter') {
    document.getElementById('loadBtn').click();
  }
});
