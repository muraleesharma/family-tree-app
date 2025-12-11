import React, { useCallback, useEffect, useState } from 'react';
import ReactFlow, {
  addEdge,
  ConnectionLineType,
  Panel,
  useNodesState,
  useEdgesState,
  ReactFlowProvider,
  Controls,
  Background,
  Handle,
  Position,
  useOnSelectionChange
} from 'reactflow';
import 'reactflow/dist/style.css';
import { User, Heart, Search, ZoomIn, Info, Sword, Crown } from 'lucide-react';
import '@fontsource/cinzel';

import { initialNodes, initialEdges } from './data/elements';
import { getLayoutedElements } from './utils/layout';

// Custom Person Node
const PersonNode = ({ data }) => {
  const isMale = data.gender === 'male';
  return (
    <div className="person-content">
      <div style={{ color: isMale ? '#93c5fd' : '#fda4af' }}>
        {data.isHead ? <Crown size={24} color="#fbbf24" fill="#fbbf24" style={{ marginBottom: 4 }} /> : <User size={24} />}
      </div>
      <div className="person-name">{data.label}</div>
      <div className="person-gen">Gen {data.generation}</div>

      {/* Handles for connections */}
      <Handle type="target" position={Position.Top} />
      <Handle type="source" position={Position.Bottom} />
    </div>
  );
};

// Custom Marriage Node
const MarriageNode = () => {
  return (
    <>
      <Handle type="target" position={Position.Top} style={{ background: 'transparent' }} />
      <div style={{ color: '#ef4444' }}>
        <Heart size={14} fill="#7f1d1d" color="#7f1d1d" />
      </div>
      <Handle type="source" position={Position.Bottom} style={{ background: 'transparent' }} />
    </>
  );
};

const nodeTypes = {
  person: PersonNode,
  marriage: MarriageNode,
};

const defaultEdgeOptions = {
  type: 'smoothstep',
  style: { stroke: '#94a3b8', strokeWidth: 2 },
  animated: true,
};

const LayoutFlow = () => {
  const [nodes, setNodes, onNodesChange] = useNodesState([]);
  const [edges, setEdges, onEdgesChange] = useEdgesState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedPerson, setSelectedPerson] = useState(null);
  const [selectedNodes, setSelectedNodes] = useState([]);
  const [familyName, setFamilyName] = useState('House of Dragons');

  // Helper to refresh layout after structural changes
  const refreshLayout = useCallback((currentNodes, currentEdges) => {
    const { nodes: layoutedNodes, edges: layoutedEdges } = getLayoutedElements(
      currentNodes,
      currentEdges
    );
    setNodes([...layoutedNodes]);
    setEdges([...layoutedEdges]);
  }, [setNodes, setEdges]);

  // Track selection for bulk delete
  useOnSelectionChange({
    onChange: ({ nodes: selected }) => {
      setSelectedNodes(selected);
      // If exactly one person is selected, set it as selectedPerson for detailed editing
      const people = selected.filter(n => n.type === 'person');
      if (people.length === 1) {
        setSelectedPerson(people[0]);
      } else {
        setSelectedPerson(null);
      }
    },
  });

  // Initial load
  useEffect(() => {
    refreshLayout(initialNodes, initialEdges);
  }, [refreshLayout]);

  const onConnect = useCallback(
    (params) =>
      setEdges((eds) =>
        addEdge({ ...params, type: ConnectionLineType.SmoothStep, animated: true }, eds)
      ),
    [setEdges]
  );

  const onNodeClick = (event, node) => {
    // Handled by useOnSelectionChange mostly, but kept for direct clicks if needed
    // Logic moved to selection change to handle bulk select properly
  };

  // --- Editing Actions ---

  const handleNameChange = (e) => {
    const newName = e.target.value;
    if (!selectedPerson) return;

    // Update local selected state (for UI responsiveness)
    setSelectedPerson((prev) => ({ ...prev, data: { ...prev.data, label: newName } }));

    // Update nodes state
    setNodes((nds) =>
      nds.map((node) => {
        if (node.id === selectedPerson.id) {
          return { ...node, data: { ...node.data, label: newName } };
        }
        return node;
      })
    );
  };

  const handleAddSpouse = () => {
    if (!selectedPerson) return;
    const currentGen = selectedPerson.data.generation;

    const spouseId = `p-${Date.now()}`;
    const marriageId = `m-${Date.now()}`;

    // Create Spouse Node
    const newSpouse = {
      id: spouseId,
      type: 'person',
      data: {
        label: 'New Spouse',
        gender: selectedPerson.data.gender === 'male' ? 'female' : 'male',
        generation: currentGen
      },
      position: { x: 0, y: 0 } // Layout will fix this
    };

    // Create Marriage Node
    const newMarriage = {
      id: marriageId,
      type: 'marriage',
      data: {},
      position: { x: 0, y: 0 }
    };

    // Create Edges
    const edge1 = { id: `e-${selectedPerson.id}-${marriageId}`, source: selectedPerson.id, target: marriageId, type: 'smoothstep' };
    const edge2 = { id: `e-${spouseId}-${marriageId}`, source: spouseId, target: marriageId, type: 'smoothstep' };

    const newNodes = [...nodes, newSpouse, newMarriage];
    const newEdges = [...edges, edge1, edge2];

    refreshLayout(newNodes, newEdges);
  };

  const handleAddChild = () => {
    if (!selectedPerson) return;

    // 1. Find if this person is already attached to a marriage node (as a parent)
    // In our structure, parents connect TO a marriage node.
    let marriageId = null;
    let marriageNode = null;

    const relevantEdge = edges.find(
      (e) => e.source === selectedPerson.id && nodes.find((n) => n.id === e.target)?.type === 'marriage'
    );

    if (relevantEdge) {
      marriageId = relevantEdge.target;
    } else {
      // Create a marriage node if none exists (single parent scenario for now)
      marriageId = `m-${Date.now()}`;
      marriageNode = {
        id: marriageId,
        type: 'marriage',
        data: {},
        position: { x: 0, y: 0 }
      };
    }

    // 2. Create Child
    const childId = `p-${Date.now() + 1}`;
    const childGen = selectedPerson.data.generation + 1;

    const newChild = {
      id: childId,
      type: 'person',
      data: {
        label: 'New Child',
        gender: 'male', // Default
        generation: childGen
      },
      position: { x: 0, y: 0 }
    };

    // 3. Connect Marriage -> Child
    const newEdge = { id: `e-${marriageId}-${childId}`, source: marriageId, target: childId, type: 'smoothstep' };

    let newNodes = [...nodes, newChild];
    let newEdges = [...edges, newEdge];

    if (marriageNode) {
      newNodes.push(marriageNode);
      // Connect Parent -> New Marriage
      newEdges.push({ id: `e-${selectedPerson.id}-${marriageId}`, source: selectedPerson.id, target: marriageId, type: 'smoothstep' });
    }

    refreshLayout(newNodes, newEdges);
  };

  const performDelete = (nodesToDeleteIds) => {
    // 1. Collect all initial nodes to delete
    let allNodesToDelete = [...nodesToDeleteIds];

    // 2. Identify potential orphan marriages
    // Iterate over all nodes we are about to delete
    nodesToDeleteIds.forEach(personId => {
      // Find edges where this person is the source (Parent -> Marriage)
      const connectedMarriageEdges = edges.filter(
        e => e.source === personId &&
          nodes.find(n => n.id === e.target)?.type === 'marriage'
      );

      connectedMarriageEdges.forEach(edge => {
        const marriageId = edge.target;

        // Re-check parent count assuming the current batch of 'nodesToDeleteIds' are gone
        const remainingParents = edges.filter(
          e => e.target === marriageId && !nodesToDeleteIds.includes(e.source)
        );

        // Check children count
        const children = edges.filter(
          e => e.source === marriageId && nodes.find(n => n.id === e.target)?.type === 'person'
        );

        // If invalid state (0 parents, or 1 parent + 0 kids), mark marriage for delete
        if (remainingParents.length === 0 || (remainingParents.length === 1 && children.length === 0)) {
          if (!allNodesToDelete.includes(marriageId)) {
            allNodesToDelete.push(marriageId);
          }
        }
      });
    });

    const remainingNodes = nodes.filter((n) => !allNodesToDelete.includes(n.id));
    const remainingEdges = edges.filter(
      (e) => !allNodesToDelete.includes(e.source) && !allNodesToDelete.includes(e.target)
    );

    // Clear selection
    setSelectedPerson(null);
    setSelectedNodes([]);
    refreshLayout(remainingNodes, remainingEdges);
  }

  const handleDeleteNode = () => {
    if (!selectedPerson) return;
    performDelete([selectedPerson.id]);
  };

  const handleBulkDelete = () => {
    if (selectedNodes.length === 0) return;
    const personIds = selectedNodes.filter(n => n.type === 'person').map(n => n.id);
    performDelete(personIds);
  };


  // Search Logic (Opacity Filter)
  useEffect(() => {
    setNodes((nds) =>
      nds.map((node) => {
        if (!searchQuery) return { ...node, style: { opacity: 1 } };

        if (node.type === 'person') {
          const match = node.data.label.toLowerCase().includes(searchQuery.toLowerCase());
          return { ...node, style: { opacity: match ? 1 : 0.1 } };
        }
        return { ...node, style: { opacity: 0.1 } };
      })
    );
  }, [searchQuery, setNodes]);

  return (
    <div style={{ width: '100vw', height: '100vh' }}>
      <div className="header-overlay centered">
        <input
          value={familyName}
          onChange={(e) => setFamilyName(e.target.value)}
          className="app-title-input"
        />
        <div className="subtitle">Royal Lineage & Genealogy</div>
        <div style={{ fontSize: '0.8rem', color: '#94a3b8', marginTop: '5px' }}>
          Valar Morghulis • Click a noble to edit
        </div>
      </div>

      <ReactFlow
        nodes={nodes}
        edges={edges}
        onNodesChange={onNodesChange}
        onEdgesChange={onEdgesChange}
        onConnect={onConnect}
        onNodeClick={onNodeClick}
        nodeTypes={nodeTypes}
        defaultEdgeOptions={defaultEdgeOptions}
        connectionLineType={ConnectionLineType.SmoothStep}
        fitView
      >
        <Background color="#334155" gap={20} />
        <Controls />
      </ReactFlow>

      {/* Sidebar UI */}
      <div className="sidebar">
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '15px' }}>
          <Search size={20} color="#cbd5e1" />
          <input
            className="search-bar"
            placeholder="Search lineage..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            style={{ marginBottom: 0 }}
          />
        </div>

        {selectedNodes.length > 1 ? (
          <div className="details-card">
            <h3 style={{ fontSize: '0.9rem', color: '#94a3b8', marginBottom: '10px' }}>Bulk Actions</h3>
            <p style={{ color: '#cbd5e1', fontSize: '0.85rem' }}>{selectedNodes.length} items selected</p>
            <button
              onClick={handleBulkDelete}
              style={{
                marginTop: '10px',
                width: '100%',
                padding: '8px',
                borderRadius: '6px',
                border: '1px solid #b91c1c',
                background: 'rgba(185, 28, 28, 0.1)',
                color: '#f87171',
                cursor: 'pointer',
                fontSize: '0.85rem'
              }}
            >
              <Sword size={14} style={{ marginRight: '5px', display: 'inline' }} />
              Exile {selectedNodes.length} Members
            </button>
          </div>
        ) : selectedPerson ? (
          <div className="details-card">
            {/* Name Editing */}
            <div style={{ marginBottom: '10px' }}>
              <label style={{ fontSize: '0.75rem', color: '#94a3b8', display: 'block', marginBottom: '4px' }}>Name</label>
              <input
                value={selectedPerson.data.label}
                onChange={handleNameChange}
                style={{
                  width: '100%',
                  padding: '8px',
                  borderRadius: '6px',
                  border: '1px solid #475569',
                  background: '#0f172a',
                  color: '#e2e8f0',
                  fontSize: '1rem',
                  fontWeight: 600,
                  fontFamily: 'Cinzel, serif'
                }}
              />
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', color: '#cbd5e1', marginBottom: '15px' }}>
              <div><span style={{ opacity: 0.6 }}>Generation:</span> {selectedPerson.data.generation}</div>
              <div><span style={{ opacity: 0.6 }}>Gender:</span> {selectedPerson.data.gender}</div>
            </div>

            <hr style={{ borderColor: 'rgba(255,255,255,0.1)', margin: '15px 0' }} />

            <h3 style={{ fontSize: '0.9rem', color: '#94a3b8', marginBottom: '10px' }}>Royal Decrees</h3>
            <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
              <button
                onClick={handleAddSpouse}
                style={{
                  flex: 1,
                  padding: '8px',
                  borderRadius: '6px',
                  border: 'none',
                  background: '#4f46e5',
                  color: 'white',
                  cursor: 'pointer',
                  fontSize: '0.85rem'
                }}
              >
                + Add Spouse
              </button>
              <button
                onClick={handleAddChild}
                style={{
                  flex: 1,
                  padding: '8px',
                  borderRadius: '6px',
                  border: 'none',
                  background: '#059669',
                  color: 'white',
                  cursor: 'pointer',
                  fontSize: '0.85rem'
                }}
              >
                + Add Child
              </button>
              <button
                onClick={handleDeleteNode}
                style={{
                  flex: 1,
                  padding: '8px',
                  borderRadius: '6px',
                  border: '1px solid #b91c1c',
                  background: 'rgba(185, 28, 28, 0.1)',
                  color: '#f87171',
                  cursor: 'pointer',
                  fontSize: '0.85rem',
                  minWidth: '100%'
                }}
              >
                <Sword size={14} style={{ marginRight: '5px', display: 'inline' }} />
                Exile Member
              </button>
            </div>

          </div>
        ) : (
          <div style={{ color: '#94a3b8', textAlign: 'center', marginTop: '20px' }}>
            <Crown size={32} style={{ marginBottom: '10px', opacity: 0.5, color: '#fbbf24' }} />
            <p style={{ fontFamily: 'Cinzel, serif' }}>Select a noble to view their history.</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default function App() {
  return (
    <ReactFlowProvider>
      <LayoutFlow />
    </ReactFlowProvider>
  );
}
