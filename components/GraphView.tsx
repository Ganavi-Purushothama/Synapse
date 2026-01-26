
import React, { useEffect, useRef } from 'react';
import * as d3 from 'd3';
import { MemoryItem } from '../types';

interface Props {
  items: MemoryItem[];
}

const GraphView: React.FC<Props> = ({ items }) => {
  const svgRef = useRef<SVGSVGElement>(null);

  useEffect(() => {
    if (!svgRef.current || items.length === 0) return;

    const width = 800;
    const height = 600;

    const svg = d3.select(svgRef.current);
    svg.selectAll("*").remove();

    // Create graph data
    const nodes = items.map(item => ({ id: item.id, title: item.title, type: item.type }));
    const links: any[] = [];

    // Simple heuristic for links: shared concepts or tags
    items.forEach(item => {
      items.forEach(other => {
        if (item.id !== other.id) {
          const commonTags = item.tags.filter(t => other.tags.includes(t));
          if (commonTags.length > 0) {
            links.push({ source: item.id, target: other.id, weight: commonTags.length });
          }
        }
      });
    });

    const simulation = d3.forceSimulation(nodes as any)
      .force("link", d3.forceLink(links).id((d: any) => d.id).distance(100))
      .force("charge", d3.forceManyBody().strength(-200))
      .force("center", d3.forceCenter(width / 2, height / 2));

    const link = svg.append("g")
      .selectAll("line")
      .data(links)
      .enter().append("line")
      .attr("stroke", "rgba(255,255,255,0.1)")
      // Fix: Wrapped typed parameter 'd: any' in parentheses for valid arrow function syntax
      .attr("stroke-width", (d: any) => Math.sqrt(d.weight));

    const node = svg.append("g")
      .selectAll("circle")
      .data(nodes)
      .enter().append("circle")
      .attr("r", 8)
      .attr("fill", (d: any) => {
        if (d.type === 'pdf') return '#ef4444';
        if (d.type === 'image') return '#3b82f6';
        if (d.type === 'audio') return '#a855f7';
        return '#10b981';
      })
      .call(d3.drag<SVGCircleElement, any>()
        .on("start", dragstarted)
        .on("drag", dragged)
        .on("end", dragended));

    node.append("title")
      .text((d: any) => d.title);

    simulation.on("tick", () => {
      link
        .attr("x1", (d: any) => d.source.x)
        .attr("y1", (d: any) => d.source.y)
        .attr("x2", (d: any) => d.target.x)
        .attr("y2", (d: any) => d.target.y);

      node
        .attr("cx", (d: any) => d.x)
        .attr("cy", (d: any) => d.y);
    });

    function dragstarted(event: any) {
      if (!event.active) simulation.alphaTarget(0.3).restart();
      event.subject.fx = event.subject.x;
      event.subject.fy = event.subject.y;
    }

    function dragged(event: any) {
      event.subject.fx = event.x;
      event.subject.fy = event.y;
    }

    function dragended(event: any) {
      if (!event.active) simulation.alphaTarget(0);
      event.subject.fx = null;
      event.subject.fy = null;
    }

  }, [items]);

  return (
    <div className="w-full h-[600px] glass rounded-2xl overflow-hidden relative">
      <svg ref={svgRef} className="w-full h-full" viewBox="0 0 800 600" />
      <div className="absolute top-4 left-4 pointer-events-none">
        <h2 className="text-sm font-semibold text-white/60">Knowledge Graph</h2>
        <p className="text-[10px] text-white/40">Connections based on shared concepts</p>
      </div>
    </div>
  );
};

export default GraphView;
