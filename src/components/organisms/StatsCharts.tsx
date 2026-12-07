"use client";

import { useEffect, useRef } from "react";
import * as d3 from "d3";
import type { CountDatum } from "@/lib/stats";

function themeColor(name: string, fallback: string): string {
  if (typeof window === "undefined") {
    return fallback;
  }
  const value = getComputedStyle(document.documentElement).getPropertyValue(name).trim();
  return value || fallback;
}

function chartPalette(): { accent: string; muted: string; text: string; bg: string; extra: string } {
  return {
    accent: themeColor("--theme-accent", "#0076B6"),
    muted: themeColor("--theme-muted", "#B0B7BC"),
    text: themeColor("--theme-text", "#FFFFFF"),
    bg: themeColor("--theme-bg", "#041E2E"),
    extra: themeColor("--theme-accent-dark", "#005A8C"),
  };
}

interface BarChartProps {
  data: CountDatum[];
  title: string;
}

interface DonutChartProps {
  data: CountDatum[];
  title: string;
}

function chartSize(width: number): { width: number; height: number } {
  const safeWidth = Math.max(240, width);
  return { width: safeWidth, height: Math.round(safeWidth * 0.62) };
}

export function BarChart({ data, title }: BarChartProps) {
  const svgRef = useRef<SVGSVGElement | null>(null);
  const wrapRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const svgNode = svgRef.current;
    const wrap = wrapRef.current;
    if (!svgNode || !wrap) {
      return;
    }

    const draw = () => {
      const { width, height } = chartSize(wrap.clientWidth);
      const margin = { top: 24, right: 12, bottom: 36, left: 36 };
      const innerWidth = width - margin.left - margin.right;
      const innerHeight = height - margin.top - margin.bottom;
      const maxValue = Math.max(1, d3.max(data, (datum) => datum.value) ?? 0);
      const colors = chartPalette();
      const barColors = [colors.accent, colors.muted, colors.text, colors.extra, colors.bg];

      const svg = d3.select(svgNode);
      svg.selectAll("*").remove();
      svg.attr("viewBox", `0 0 ${width} ${height}`).attr("width", "100%").attr("height", height);
      svg.attr("role", "img").attr("aria-label", title);

      const group = svg.append("g").attr("transform", `translate(${margin.left},${margin.top})`);
      const x = d3
        .scaleBand()
        .domain(data.map((datum) => datum.label))
        .range([0, innerWidth])
        .padding(0.28);
      const y = d3.scaleLinear().domain([0, maxValue]).nice().range([innerHeight, 0]);
      const yMax = y.domain()[1] ?? maxValue;
      if (yMax <= maxValue) {
        y.domain([0, maxValue + 1]);
      }

      group
        .append("g")
        .attr("transform", `translate(0,${innerHeight})`)
        .call(d3.axisBottom(x).tickSizeOuter(0))
        .selectAll("text")
        .attr("fill", colors.muted);
      group
        .selectAll(".domain, .tick line")
        .attr("stroke", colors.muted);

      group
        .append("g")
        .call(d3.axisLeft(y).ticks(Math.min(5, maxValue)).tickFormat(d3.format("d")))
        .selectAll("text")
        .attr("fill", colors.muted);
      group.selectAll(".domain, .tick line").attr("stroke", colors.muted);

      group
        .selectAll("rect")
        .data(data)
        .join("rect")
        .attr("x", (datum) => x(datum.label) ?? 0)
        .attr("y", (datum) => y(datum.value))
        .attr("width", x.bandwidth())
        .attr("height", (datum) => innerHeight - y(datum.value))
        .attr("fill", (_datum, index) => barColors[index % barColors.length] ?? colors.accent)
        .attr("rx", 4);

      group
        .selectAll("text.value")
        .data(data)
        .join("text")
        .attr("class", "value")
        .attr("x", (datum) => (x(datum.label) ?? 0) + x.bandwidth() / 2)
        .attr("y", (datum) => y(datum.value) - 6)
        .attr("text-anchor", "middle")
        .attr("fill", colors.text)
        .attr("font-size", 12)
        .text((datum) => String(datum.value));
    };

    draw();
    const observer = new ResizeObserver(draw);
    observer.observe(wrap);
    const themeObserver = new MutationObserver(draw);
    themeObserver.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme", "style"] });
    return () => {
      observer.disconnect();
      themeObserver.disconnect();
    };
  }, [data, title]);

  return (
    <div ref={wrapRef} className="w-full">
      <svg ref={svgRef} className="block w-full" />
    </div>
  );
}

export function DonutChart({ data, title }: DonutChartProps) {
  const svgRef = useRef<SVGSVGElement | null>(null);
  const wrapRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const svgNode = svgRef.current;
    const wrap = wrapRef.current;
    if (!svgNode || !wrap) {
      return;
    }

    const draw = () => {
      const width = Math.max(240, wrap.clientWidth);
      const height = Math.round(width * 0.72);
      const radius = Math.min(width, height) / 2 - 8;
      const colors = chartPalette();
      const sliceColors = [colors.accent, colors.muted, colors.text, colors.extra, colors.bg];
      const svg = d3.select(svgNode);
      svg.selectAll("*").remove();
      svg.attr("viewBox", `0 0 ${width} ${height}`).attr("width", "100%").attr("height", height);
      svg.attr("role", "img").attr("aria-label", title);

      const group = svg.append("g").attr("transform", `translate(${width / 2},${height / 2})`);
      const pie = d3
        .pie<CountDatum>()
        .sort(null)
        .value((datum) => datum.value);
      const arc = d3.arc<d3.PieArcDatum<CountDatum>>().innerRadius(radius * 0.58).outerRadius(radius);
      const slices = pie(data.length > 0 ? data : [{ key: "empty", label: "Empty", value: 1 }]);

      group
        .selectAll("path")
        .data(slices)
        .join("path")
        .attr("d", arc)
        .attr("fill", (_datum, index) =>
          data.length === 0 ? colors.extra : (sliceColors[index % sliceColors.length] ?? colors.accent),
        )
        .attr("stroke", colors.bg)
        .attr("stroke-width", 2);

      const total = d3.sum(data, (datum) => datum.value);
      group
        .append("text")
        .attr("text-anchor", "middle")
        .attr("dy", "0.35em")
        .attr("fill", colors.text)
        .attr("font-size", 18)
        .attr("font-weight", 700)
        .text(String(total));
    };

    draw();
    const observer = new ResizeObserver(draw);
    observer.observe(wrap);
    const themeObserver = new MutationObserver(draw);
    themeObserver.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme", "style"] });
    return () => {
      observer.disconnect();
      themeObserver.disconnect();
    };
  }, [data, title]);

  return (
    <div ref={wrapRef} className="w-full">
      <svg ref={svgRef} className="block w-full" />
    </div>
  );
}
