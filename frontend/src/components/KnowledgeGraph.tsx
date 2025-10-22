import React, { useEffect, useRef } from 'react';
import ForceGraph2D from 'react-force-graph-2d';
import { MeetingDetail } from '../services/api';

interface KnowledgeGraphProps {
  meeting: MeetingDetail;
}

interface GraphNode {
  id: string;
  name: string;
  type: 'meeting' | 'topic' | 'decision' | 'action';
  val: number;
}

interface GraphLink {
  source: string;
  target: string;
}

const KnowledgeGraph: React.FC<KnowledgeGraphProps> = ({ meeting }) => {
  const graphRef = useRef<any>();

  const buildGraphData = (): { nodes: GraphNode[]; links: GraphLink[] } => {
    const nodes: GraphNode[] = [];
    const links: GraphLink[] = [];

    // Central meeting node
    nodes.push({
      id: 'meeting',
      name: meeting.title || meeting.filename,
      type: 'meeting',
      val: 20,
    });

    // Topic nodes
    meeting.topics.forEach((topic) => {
      const topicId = `topic-${topic.id}`;
      nodes.push({
        id: topicId,
        name: topic.tag,
        type: 'topic',
        val: 10,
      });
      links.push({ source: 'meeting', target: topicId });
    });

    // Decision nodes
    meeting.decisions.forEach((decision, idx) => {
      const decisionId = `decision-${decision.id}`;
      nodes.push({
        id: decisionId,
        name: decision.text.substring(0, 30) + (decision.text.length > 30 ? '...' : ''),
        type: 'decision',
        val: 8,
      });
      links.push({ source: 'meeting', target: decisionId });

      // Link decisions to related topics if keywords match
      meeting.topics.forEach((topic) => {
        if (decision.text.toLowerCase().includes(topic.tag.toLowerCase())) {
          links.push({ source: decisionId, target: `topic-${topic.id}` });
        }
      });
    });

    // Action item nodes
    meeting.action_items.forEach((action, idx) => {
      const actionId = `action-${action.id}`;
      nodes.push({
        id: actionId,
        name: action.text.substring(0, 30) + (action.text.length > 30 ? '...' : ''),
        type: 'action',
        val: 8,
      });
      links.push({ source: 'meeting', target: actionId });

      // Link actions to related topics if keywords match
      meeting.topics.forEach((topic) => {
        if (action.text.toLowerCase().includes(topic.tag.toLowerCase())) {
          links.push({ source: actionId, target: `topic-${topic.id}` });
        }
      });
    });

    return { nodes, links };
  };

  const graphData = buildGraphData();

  const getNodeColor = (node: GraphNode) => {
    switch (node.type) {
      case 'meeting':
        return '#3B82F6'; // blue
      case 'topic':
        return '#A855F7'; // purple
      case 'decision':
        return '#10B981'; // green
      case 'action':
        return '#F59E0B'; // orange
      default:
        return '#6B7280'; // gray
    }
  };

  return (
    <div className="w-full h-[600px] border border-gray-200 rounded-lg overflow-hidden">
      {graphData.nodes.length > 1 ? (
        <ForceGraph2D
          ref={graphRef}
          graphData={graphData}
          nodeLabel="name"
          nodeAutoColorBy="type"
          nodeColor={getNodeColor}
          linkColor={() => '#D1D5DB'}
          linkWidth={2}
          nodeCanvasObject={(node: any, ctx, globalScale) => {
            const label = node.name;
            const fontSize = 12 / globalScale;
            ctx.font = `${fontSize}px Sans-Serif`;
            const textWidth = ctx.measureText(label).width;
            const bckgDimensions = [textWidth, fontSize].map((n) => n + fontSize * 0.4);

            ctx.fillStyle = getNodeColor(node);
            ctx.beginPath();
            ctx.arc(node.x, node.y, node.val / 2, 0, 2 * Math.PI, false);
            ctx.fill();

            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
            ctx.fillStyle = '#1F2937';
            ctx.fillText(label, node.x, node.y + node.val / 2 + fontSize);
          }}
          onNodeClick={(node) => {
            console.log('Clicked node:', node);
          }}
        />
      ) : (
        <div className="flex items-center justify-center h-full text-gray-500">
          Not enough data to generate a knowledge graph
        </div>
      )}
    </div>
  );
};

export default KnowledgeGraph;

