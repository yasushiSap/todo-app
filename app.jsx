const { useState, useEffect, useRef } = React;

// 編集用インプット — マウント時に自動フォーカス
function EditInput({ defaultValue, onConfirm, onCancel }) {
  const ref = useRef(null);

  useEffect(() => {
    ref.current?.focus();
    ref.current?.select();
  }, []);

  function handleKeyDown(e) {
    if (e.key === 'Enter')  { e.preventDefault(); onConfirm(ref.current.value); }
    if (e.key === 'Escape') { e.preventDefault(); onCancel(); }
  }

  return (
    <input
      ref={ref}
      className="edit-input"
      type="text"
      defaultValue={defaultValue}
      maxLength={200}
      onKeyDown={handleKeyDown}
      onBlur={() => onConfirm(ref.current.value)}
    />
  );
}

// 1件分のTODO行
function TodoItem({ todo, isEditing, onToggle, onDelete, onStartEdit, onConfirmEdit, onCancelEdit }) {
  return (
    <li className={`todo-item${todo.done ? ' done' : ''}`}>
      <input
        type="checkbox"
        checked={todo.done}
        onChange={() => onToggle(todo.id)}
      />
      {isEditing
        ? <EditInput
            defaultValue={todo.text}
            onConfirm={(text) => onConfirmEdit(todo.id, text)}
            onCancel={onCancelEdit}
          />
        : <span
            className="todo-text"
            onDoubleClick={() => !todo.done && onStartEdit(todo.id)}
          >
            {todo.text}
          </span>
      }
      <button className="delete-btn" aria-label="削除" onClick={() => onDelete(todo.id)}>
        ✕
      </button>
    </li>
  );
}

// フィルタータブ
const FILTERS = [
  { key: 'all',    label: 'すべて'  },
  { key: 'active', label: '未完了'  },
  { key: 'done',   label: '完了済み' },
];

// アプリ本体
function App() {
  const [todos, setTodos] = useState(() =>
    JSON.parse(localStorage.getItem('todos') || '[]')
  );
  const [filter, setFilter]       = useState('all');
  const [editingId, setEditingId] = useState(null);
  const [inputText, setInputText] = useState('');

  // todos が変わるたびに localStorage へ保存
  useEffect(() => {
    localStorage.setItem('todos', JSON.stringify(todos));
  }, [todos]);

  function addTodo() {
    const text = inputText.trim();
    if (!text) return;
    setTodos(prev => [...prev, { id: Date.now(), text, done: false }]);
    setInputText('');
  }

  function toggle(id) {
    setTodos(prev => prev.map(t => t.id === id ? { ...t, done: !t.done } : t));
  }

  function remove(id) {
    setTodos(prev => prev.filter(t => t.id !== id));
    if (editingId === id) setEditingId(null);
  }

  function confirmEdit(id, text) {
    const trimmed = text.trim();
    if (trimmed) {
      setTodos(prev => prev.map(t => t.id === id ? { ...t, text: trimmed } : t));
    }
    setEditingId(null);
  }

  function clearDone() {
    setTodos(prev => prev.filter(t => !t.done));
  }

  const filtered  = todos.filter(t =>
    filter === 'all' ? true : filter === 'done' ? t.done : !t.done
  );
  const remaining = todos.filter(t => !t.done).length;
  const hasDone   = todos.some(t => t.done);

  return (
    <div className="container">
      <h1>TODO</h1>

      <div className="input-row">
        <input
          type="text"
          placeholder="新しいタスクを入力..."
          maxLength={200}
          autoComplete="off"
          value={inputText}
          onChange={e => setInputText(e.target.value)}
          onKeyDown={e => e.key === 'Enter' && addTodo()}
        />
        <button onClick={addTodo}>追加</button>
      </div>

      <div className="filters">
        {FILTERS.map(({ key, label }) => (
          <button
            key={key}
            className={filter === key ? 'active' : ''}
            onClick={() => setFilter(key)}
          >
            {label}
          </button>
        ))}
      </div>

      <p className="hint">テキストをダブルクリックで編集</p>

      <ul className="todo-list">
        {filtered.length === 0
          ? (
            <li className="empty">
              タスクがありません<br />
              <small>上の入力欄からタスクを追加できます</small>
            </li>
          )
          : filtered.map(t => (
            <TodoItem
              key={t.id}
              todo={t}
              isEditing={editingId === t.id}
              onToggle={toggle}
              onDelete={remove}
              onStartEdit={setEditingId}
              onConfirmEdit={confirmEdit}
              onCancelEdit={() => setEditingId(null)}
            />
          ))
        }
      </ul>

      <div className="footer">
        <span>残り {remaining} 件</span>
        {hasDone && (
          <button className="clear-btn" onClick={clearDone}>
            完了済みを削除
          </button>
        )}
      </div>
    </div>
  );
}

ReactDOM.createRoot(document.getElementById('root')).render(<App />);
