
import {
  Music,
  Laugh,
  Palette,
  Trophy,
  Clapperboard
} from "lucide-react";

import "../styles/ExploreCategories.css";

const categories = [
  { id: 1, name: "Music", icon: Music },
  { id: 2, name: "Comedy", icon: Laugh },
  { id: 3, name: "Arts & Culture", icon: Palette },
  { id: 4, name: "Sports", icon: Trophy },
  { id: 5, name: "Movies", icon: Clapperboard }
];

function ExploreCategories() {
  return (
    <section className="categories-section">
      <div className="categories-container">

        <div className="categories-heading">
          <span className="categories-heading-line"></span>
          <h2>Explore Categories</h2>
        </div>

        <div className="categories-grid">
          {categories.map((category) => {
            const Icon = category.icon;

            return (
              <div className="category-card" key={category.id}>
                <Icon size={23} strokeWidth={2.2} />
                <h3>{category.name}</h3>
              </div>
            );
          })}
        </div>

      </div>
    </section>
  );
}

export default ExploreCategories;
