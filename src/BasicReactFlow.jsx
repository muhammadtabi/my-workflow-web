// import { useCallback } from 'react';
// import ReactFlow, {
//     MiniMap,
//     Controls,
//     Background,
//     useNodesState,
//     useEdgesState,
//     addEdge,
// } from 'reactflow';
// import { v4 as uuidv4 } from 'uuid';

// import 'reactflow/dist/style.css';

// const initialNodes = [
//     {
//         id: '1',
//         position: { x: 0, y: 0 },
//         data: { label: '1' }
//     },

//     {
//         id: '2',
//         position: { x: 0, y: 100 },
//         data: { label: '2' }
//     },
// ];

// const initialEdges = [
//     {
//         id: 'e1-2',
//         source: '1',
//         target: '2'
//     }
// ];



// export default function BasicReactFlow() {
//     const [nodes, setNodes, onNodesChange] = useNodesState(initialNodes);
//     const [edges, setEdges, onEdgesChange] = useEdgesState(initialEdges);

//     const onConnect = useCallback((params) => setEdges((eds) => addEdge(params, eds)), [setEdges]);
//     const addAgent = () => {
//         const newId = uuidv4();
//         const newNode = {
//             id: newId,
//             data: { label: `Agent ${newId.slice(0, 2)}` },
//             position: {
//                 x: Math.random() * 400 + 100,
//                 y: Math.random() * 300 + 100,
//             },
//         };

//         setNodes((nds) => [...nds, newNode]);
//     };
//     return (
//         <div style={{ width: "100%", height: "100vh" }}>
//             <button
//                 onClick={addAgent}
//                 style={{
//                     position: "absolute",
//                     zIndex: 10,
//                     right: 10,
//                     top: 10,
//                     padding: "10px, 8px"
//                 }}
//             >Add Agent
//             </button>
//             <ReactFlow
//                 nodes={nodes}
//                 edges={edges}
//                 onNodesChange={onNodesChange}
//                 onEdgesChange={onEdgesChange}
//                 onConnect={onConnect}
//             >
//                 <MiniMap />
//                 <Controls />
//                 {/* <Background /> */}
//             </ReactFlow>
//         </div>

//     );
// }



// my-workflow-app/src/BasicReactFlow.jsx
import { useCallback, useMemo, useEffect } from 'react';
import ReactFlow, {
  MiniMap,
  Controls,
  Background,
  useNodesState,
  useEdgesState,
  addEdge,
  useReactFlow,
  ReactFlowProvider,
} from 'reactflow';
import { v4 as uuidv4 } from 'uuid';

import 'reactflow/dist/style.css';


const initialNodes = [
  { 
    id: '1', 
    position: { x: 0, y: 0 }, 
    data: { label: 'Start Node' } 
  },
  { 
    id: '2', 
    position: { x: 0, y: 100 }, 
    data: { label: 'End Node' } 
  },
];

const initialEdges = [{ 
  id: 'e1-2', 
  source: '1', 
  target: '2' 
}];


const nodeStyles = {
  background: '#fff',
  border: '1px solid #ddd',
  borderRadius: '3px',
  padding: '10px',
  fontSize: '12px',
  minWidth: '120px',
  textAlign: 'center',
  boxShadow: '0 2px 4px rgba(0,0,0,0.1)',
};


function FlowComponent() {
  const [nodes, setNodes, onNodesChange] = useNodesState(initialNodes);
  const [edges, setEdges, onEdgesChange] = useEdgesState(initialEdges);
//   const { getNode, getEdge } = useReactFlow();

 
  const onConnect = useCallback(
    (params) => setEdges((eds) => addEdge(params, eds)), 
    [setEdges]
  );

  
  const addAgent = useCallback(() => {
    const newId = uuidv4();
    const shortId = newId.slice(0, 8);
    
    const newNode = {
      id: newId,
      data: { 
        label: `Agent ${shortId}`
      },
      position: {
        x: Math.random() * 400 + 100,
        y: Math.random() * 300 + 100,
      },
      style: nodeStyles,
    };

    setNodes((nds) => [...nds, newNode]);
  }, [setNodes]);

    // selected nodes and edges
  const selectedNodes = useMemo(() => 
    nodes.filter(node => node.selected), 
    [nodes]
  );

  const selectedEdges = useMemo(() => 
    edges.filter(edge => edge.selected), 
    [edges]
  );

  // Delete selected nodes
  const deleteSelectedNodes = useCallback(() => {
    if (selectedNodes.length === 0) return;
    
    const nodeIdsToDelete = selectedNodes.map(node => node.id);
    
    setNodes((nds) => nds.filter(node => !nodeIdsToDelete.includes(node.id)));
    
    
    setEdges((eds) => 
      eds.filter(edge => 
        !nodeIdsToDelete.includes(edge.source) && 
        !nodeIdsToDelete.includes(edge.target)
      )
    );
  }, [selectedNodes, setNodes, setEdges]);

  // Delete selected edges
  const deleteSelectedEdges = useCallback(() => {
    if (selectedEdges.length === 0) return;
    
    const edgeIdsToDelete = selectedEdges.map(edge => edge.id);
    
    setEdges((eds) => 
      eds.filter(edge => !edgeIdsToDelete.includes(edge.id))
    );
  }, [selectedEdges, setEdges]);

  // Delete both selected nodes and edges
  const deleteSelectedElements = useCallback(() => {
    deleteSelectedNodes();
    deleteSelectedEdges();
  }, [deleteSelectedNodes, deleteSelectedEdges]);

  // Keyboard delete 
  const onKeyDown = useCallback((event) => {
    if ((event.key === 'Delete' || event.key === 'Backspace') && 
        (selectedNodes.length > 0 || selectedEdges.length > 0)) {
      event.preventDefault();
      deleteSelectedElements();
    }
  }, [selectedNodes.length, selectedEdges.length, deleteSelectedElements]);

  
  useEffect(() => {
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [onKeyDown]);

  return (
    <div 
      style={{ width: "100%", height: "100vh", position: "relative" }}
      tabIndex={0} 
    >
      
      <div style={{
        position: "absolute",
        zIndex: 10,
        right: 10,
        top: 10,
        display: "flex",
        flexDirection: "column",
        gap: "10px",
      }}>
        <button
          onClick={addAgent}
          style={{
            padding: "10px 16px",
            backgroundColor: "#007bff",
            color: "white",
            border: "none",
            borderRadius: "4px",
            cursor: "pointer",
            fontSize: "14px",
            fontWeight: "bold",
          }}
        >
          Add Agent
        </button>

        {/* Delete Selected Nodes Button */}
        <button
          onClick={deleteSelectedNodes}
          disabled={selectedNodes.length === 0}
          style={{
            padding: "10px 16px",
            backgroundColor: selectedNodes.length > 0 ? "#dc3545" : "#6c757d",
            color: "white",
            border: "none",
            borderRadius: "4px",
            cursor: selectedNodes.length > 0 ? "pointer" : "not-allowed",
            fontSize: "14px",
            fontWeight: "bold",
            opacity: selectedNodes.length > 0 ? 1 : 0.6,
          }}
        >
          Delete Nodes ({selectedNodes.length})
        </button>

        {/* Delete Selected Edges Button */}
        <button
          onClick={deleteSelectedEdges}
          disabled={selectedEdges.length === 0}
          style={{
            padding: "10px 16px",
            backgroundColor: selectedEdges.length > 0 ? "#dc3545" : "#6c757d",
            color: "white",
            border: "none",
            borderRadius: "4px",
            cursor: selectedEdges.length > 0 ? "pointer" : "not-allowed",
            fontSize: "14px",
            fontWeight: "bold",
            opacity: selectedEdges.length > 0 ? 1 : 0.6,
          }}
        >
          Delete Edges ({selectedEdges.length})
        </button>

        {/* Delete All Selected Elements */}
        <button
          onClick={deleteSelectedElements}
          disabled={selectedNodes.length === 0 && selectedEdges.length === 0}
          style={{
            padding: "10px 16px",
            backgroundColor: (selectedNodes.length > 0 || selectedEdges.length > 0) ? "#dc3545" : "#6c757d",
            color: "white",
            border: "none",
            borderRadius: "4px",
            cursor: (selectedNodes.length > 0 || selectedEdges.length > 0) ? "pointer" : "not-allowed",
            fontSize: "14px",
            fontWeight: "bold",
            opacity: (selectedNodes.length > 0 || selectedEdges.length > 0) ? 1 : 0.6,
          }}
        >
          Delete Selected ({selectedNodes.length + selectedEdges.length})
        </button>
      </div>
      
      {/* Selection Info */}
      <div style={{
        position: "absolute",
        zIndex: 10,
        left: 10,
        top: 10,
        backgroundColor: "rgba(235, 232, 232, 0.9)",
        padding: "10px",
        borderRadius: "4px",
        border: "1px solid #ddd",
        fontSize: "12px",
      }}>
        <div>Selected Nodes: {selectedNodes.length}</div>
        <div>Selected Edges: {selectedEdges.length}</div>
        <div style={{ fontSize: "10px", color: "#292929ff", marginTop: "5px" }}>
          Press Delete/Backspace to delete selected
        </div>
      </div>
      
      {/* React Flow Canvas */}
      <ReactFlow
        nodes={nodes}
        edges={edges}
        onNodesChange={onNodesChange}
        onEdgesChange={onEdgesChange}
        onConnect={onConnect}
        fitView
        deleteKeyCode={['Delete', 'Backspace']} 
        selectionKeyCode={null} 
      >
        <MiniMap 
          nodeStrokeColor="#0041d0"
          nodeColor="rgba(0, 145, 255, 0.2)"
        />
        <Controls />
        {/* <Background variant="dots" gap={12} size={1} /> */}
      </ReactFlow>
    </div>
  );
}


export default function BasicReactFlow() {
  return (
    <ReactFlowProvider>
      <FlowComponent />
    </ReactFlowProvider>
  );
}