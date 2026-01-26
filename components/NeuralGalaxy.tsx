
import React, { useEffect, useRef } from 'react';
import * as d3 from 'd3';
import { MemoryItem } from '../types';

interface Props {
  items: MemoryItem[];
}

const NeuralGalaxy: React.FC<Props> = ({ items }) => {
  const svgRef = useRef<SVGSVGElement>(null);

  useEffect(() => {
    if (!svgRef.current || items.length === 0) return;

    const width = svgRef.current.clientWidth;
    const height = 600;

    const svg = d3.select(svgRef.current);
    svg.selectAll("*").remove();

    // Define Gradients for celestial feel
    const defs = svg.append("defs");
    const gradient = defs.append("radialGradient")
      .attr("id", "nodeGradient")
      .attr("cx", "50%")
      .attr("cy", "50%")
      .attr("r", "50%");
    
    gradient.append("stop").attr("offset", "0%").attr("stop-color", "#60a5fa");
    gradient.append("stop").attr("offset", "100%").attr("stop-color", "rgba(59, 130, 246, 0)");

    const nodes = items.map(item => ({ 
      id: item.id, 
      title: item.title, 
      type: item.type,
      size: 4 + (item.accessCount * 0.5) 
    }));
    
    const links: any[] = [];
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
      .force("link", d3.forceLink(links).id((d: any) => d.id).distance(150))
      .force("charge", d3.forceManyBody().strength(-300))
      .force("center", d3.forceCenter(width / 2, height / 2))
      .force("collision", d3.forceCollide().radius(30));

    const link = svg.append("g")
      .selectAll("line")
      .data(links)
      .enter().append("line")
      .attr("stroke", "rgba(59, 130, 246, 0.15)")
      .attr("stroke-width", (d: any) => d.weight);

    const nodeGroup = svg.append("g")
      .selectAll("g")
      .data(nodes)
      .enter().append("g")
      .call(d3.drag<SVGGElement, any>()
        .on("start", (e, d) => {
          if (!e.active) simulation.alphaTarget(0.3).restart();
          d.fx = d.x; d.fy = d.y;
        })
        .on("drag", (e, d) => { d.fx = e.x; d.fy = e.y; })
        .on("end", (e, d) => {
          if (!e.active) simulation.alphaTarget(0);
          d.fx = null; d.fy = null;
        }));

    // Glow Layer
    nodeGroup.append("circle")
      .attr("r", (d: any) => d.size * 3)
      .attr("fill", "url(#nodeGradient)")
      .style("opacity", 0.4);

    // Core Star
    nodeGroup.append("circle")
      .attr("r", (d: any) => d.size)
      .attr("fill", "#fff")
      .attr("class", "star-core")
      .style("filter", "drop-shadow(0 0 5px #60a5fa)");

    nodeGroup.append("text")
      .text((d: any) => d.title)
      .attr("dx", 12)
      .attr("dy", 4)
      .style("font-size", "10px")
      .style("font-weight", "bold")
      .style("fill", "rgba(255,255,255,0.4)")
      .style("pointer-events", "none");

    simulation.on("tick", () => {
      link
        .attr("x1", (d: any) => d.source.x)
        .attr("y1", (d: any) => d.source.y)
        .attr("x2", (d: any) => d.target.x)
        .attr("y2", (d: any) => d.target.y);

      nodeGroup.attr("transform", (d: any) => `translate(${d.x},${d.y})`);
    });

  }, [items]);

  return (
    <div className="w-full h-full relative overflow-hidden">
      <div className="absolute top-8 left-8 z-10">
        <h2 className="text-xs font-black uppercase tracking-[0.4em] text-blue-500 mb-1">Knowledge Galaxy</h2>
        <p className="text-[10px] text-gray-500 font-bold">Neural clusters mapped by semantic density</p>
      </div>
      <svg ref={svgRef} className="w-full h-full cursor-grab active:cursor-grabbing" />
    </div>
  );
};

export default NeuralGalaxy;
