# コードプレビュー

::code-preview
---
initialHeight: 400
initialHtmlCode: |
  <div class="container">
      <div class="item">Item 1</div>
      <div class="item">Item 2</div>
      <div class="item">Item 3</div>
  </div>

initialCssCode: |
  .container {
    display: flex;
    justify-content: space-between;
  }
  .item {
    padding: 20px;
    background-color: #f0f0f0;
  }

initialJsCode: |
  console.log('Hello from the CodePreview component!');
  document.querySelector('.greeting').style.backgroundColor = '#f0f0f0';
---
::