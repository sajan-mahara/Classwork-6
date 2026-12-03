import { useEffect, useState } from "react";
import Handlebars from "handlebars";
import "./App.css";

// Custom helper to format prices with two decimal places
Handlebars.registerHelper("toPriceLabel", function (amount) {
  const numericValue = Number(amount);
  return Number.isNaN(numericValue) ? "$0.00" : `$${numericValue.toFixed(2)}`;
});

const cardTemplateSource = `
  <article class="product-panel">
    <header class="product-header">
      <h1 class="product-heading">{{heading}}</h1>
      <span class="discount-badge">-{{discountPercentage}}%</span>
    </header>

    <p class="product-cost">{{toPriceLabel price}}</p>

    <ul class="badge-list">
      {{#each tags}}
        <li class="badge-item {{#if @first}}badge-featured{{/if}}">{{this}}</li>
      {{/each}}
    </ul>
  </article>
`;

const renderProductCard = Handlebars.compile(cardTemplateSource);

const fallbackMedicalProduct = {
  heading: "Digital Fingertip Pulse Oximeter",
  price: 29.99,
  discountPercentage: 12.5,
  tags: ["medical", "diagnostics", "home-care", "portable"],
};

export default function App() {
  const [item, setItem] = useState(null);
  const [isFetching, setIsFetching] = useState(true);
  const [errorMsg, setErrorMsg] = useState("");

  useEffect(() => {
    let active = true;

    fetch("https://dummyjson.com/products/search?q=oximeter")
      .then((response) => {
        if (!response.ok) {
          throw new Error("Failed to load medical product data");
        }
        return response.json();
      })
      .then((payload) => {
        if (!active) return;

        const found = Array.isArray(payload.products) && payload.products[0];

        if (found) {
          setItem({
            heading: found.title,
            price: found.price,
            discountPercentage: found.discountPercentage,
            tags:
              Array.isArray(found.tags) && found.tags.length > 0
                ? ["medical", ...found.tags]
                : ["medical", "healthcare"],
          });
        } else {
          setItem(fallbackMedicalProduct);
        }

        setIsFetching(false);
      })
      .catch((err) => {
        if (!active) return;
        setErrorMsg(err.message);
        setIsFetching(false);
      });

    return () => {
      active = false;
    };
  }, []);

  if (isFetching) {
    return <p className="status-text">Loading medical product...</p>;
  }

  if (errorMsg) {
    return <p className="status-text">Error: {errorMsg}</p>;
  }

  const markup = renderProductCard(item);

  return <section dangerouslySetInnerHTML={{ __html: markup }} />;
}