const data = Array.from({ length: 5000 }, (_, idx) => ({
  id: idx + 1,
  value: Math.round(Math.sin(idx) * 1000)
}));

export default function HeavyStats() {
  const sum = data.reduce((acc, item) => acc + item.value, 0);

  return (
    <div className="card">
      <h3>Тяжелый виджет</h3>
      <p>Элемент служит для имитации более тяжелого модуля в lazy-чанке.</p>
      <p>Количество записей: {data.length}</p>
      <p>Контрольная сумма: {sum}</p>
    </div>
  );
}
