import React from "react";
import "./ProductStats.css";

const ProductStats = ({ type, count, percentage, color }) => {
  return (
    <div className="product_stats_statContainer">
      <div className="product_stats_statInfo">
        <div
          className="product_stats_indicator"
          style={{ backgroundColor: color }}
        />
        <div className="product_stats_label">{type}</div>
      </div>
      <div className="product_stats_numbers">
        <div className="product_stats_count">{count}</div>
        <div className="product_stats_percentage">({percentage}%)</div>
      </div>
    </div>
  );
};

export default ProductStats;
