import HeavyStats from "../widgets/HeavyStats";

export default function AboutPage() {
  return (
    <section>
      <h2>О нас</h2>
      <p>Этот маршрут подгружается лениво отдельным чанком.</p>
      <HeavyStats />
    </section>
  );
}
