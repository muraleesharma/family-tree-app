import dagre from 'dagre';
import { Position } from 'reactflow';

const nodeWidth = 180;
const nodeHeight = 80;
const marriageNodeSize = 20;

export const getLayoutedElements = (nodes, edges, direction = 'TB') => {
    const dagreGraph = new dagre.graphlib.Graph();
    dagreGraph.setDefaultEdgeLabel(() => ({}));

    const isHorizontal = direction === 'LR';
    dagreGraph.setGraph({ rankdir: direction });

    nodes.forEach((node) => {
        // Adjust dimensions based on type
        const width = node.type === 'marriage' ? marriageNodeSize : nodeWidth;
        const height = node.type === 'marriage' ? marriageNodeSize : nodeHeight;
        dagreGraph.setNode(node.id, { width, height });
    });

    edges.forEach((edge) => {
        dagreGraph.setEdge(edge.source, edge.target);
    });

    dagre.layout(dagreGraph);

    nodes.forEach((node) => {
        const nodeWithPosition = dagreGraph.node(node.id);
        node.targetPosition = isHorizontal ? Position.Left : Position.Top;
        node.sourcePosition = isHorizontal ? Position.Right : Position.Bottom;

        // We are shifting the dagre node position (anchor=center center) to the top left
        // so it matches React Flow's anchor point (top left).
        const width = node.type === 'marriage' ? marriageNodeSize : nodeWidth;
        const height = node.type === 'marriage' ? marriageNodeSize : nodeHeight;

        node.position = {
            x: nodeWithPosition.x - width / 2,
            y: nodeWithPosition.y - height / 2,
        };

        return node;
    });

    return { nodes, edges };
};
