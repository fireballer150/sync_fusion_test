import React, { useState, useEffect, useRef } from 'react';
import { TreeGridComponent, ColumnsDirective, ColumnDirective, Inject, Page, Selection, Toolbar, ToolbarItems } from '@syncfusion/ej2-react-treegrid';
import { PageSettingsModel, SelectionSettingsModel } from '@syncfusion/ej2-react-treegrid';
import dummyData from '../data/dummyData.json';
import '../styles/treeboard.css';

interface BoardItem {
  id: number;
  title: string;
  author: string;
  date: string;
  views: number;
  parentId: number | null;
  hasChildren: boolean;
}

interface TreeBoardItem {
  taskID: number;
  taskName: string;
  author: string;
  date: string;
  views: number;
  parentID?: number | null;
  expanded?: boolean;
  hasChildren?: boolean;
  originalId: number;
}

const TreeBoard: React.FC = () => {
  const [data, setData] = useState<TreeBoardItem[]>([]);
  const [selectedRows, setSelectedRows] = useState<number[]>([]);
  const treeGridRef = useRef<TreeGridComponent>(null);

  useEffect(() => {
    // 더미데이터를 Tree 구조로 변환
    const flatData: BoardItem[] = dummyData as BoardItem[];
    const treeData: TreeBoardItem[] = [];

    // parentId가 null인 항목들 (최상위 노드)
    const rootItems = flatData.filter(item => item.parentId === null);
    
    rootItems.forEach(rootItem => {
      const treeItem: TreeBoardItem = {
        taskID: rootItem.id,
        taskName: rootItem.title,
        author: rootItem.author,
        date: rootItem.date,
        views: rootItem.views,
        parentID: null,
        expanded: false, // 초기에는 접혀있음
        hasChildren: rootItem.hasChildren,
        originalId: rootItem.id,
      };
      treeData.push(treeItem);

      // 하위 항목들 추가
      const children = flatData.filter(item => item.parentId === rootItem.id);
      children.forEach(child => {
        const childTreeItem: TreeBoardItem = {
          taskID: child.id,
          taskName: child.title,
          author: child.author,
          date: child.date,
          views: child.views,
          parentID: rootItem.id,
          expanded: false,
          hasChildren: child.hasChildren,
          originalId: child.id,
        };
        treeData.push(childTreeItem);
      });
    });

    setData(treeData);
  }, []);

  // TreeGrid가 마운트된 후 모든 노드를 접기
  useEffect(() => {
    if (treeGridRef.current && data.length > 0) {
      setTimeout(() => {
        if (treeGridRef.current) {
          treeGridRef.current.collapseAll();
        }
      }, 100);
    }
  }, [data]);

  const pageSettings: PageSettingsModel = {
    pageSize: 10,
    pageSizes: [10, 20, 50, 100],
  };

  const selectionSettings: SelectionSettingsModel = {
    type: 'Multiple',
    mode: 'Row',
    checkboxMode: 'Default',
    persistSelection: true,
  };

  // 모든 하위 노드 ID 수집 함수
  const collectAllChildIds = (parentId: number): number[] => {
    const childIds: number[] = [];
    const directChildren = data.filter(item => item.parentID === parentId);
    directChildren.forEach(child => {
      childIds.push(child.taskID);
      if (child.hasChildren) {
        childIds.push(...collectAllChildIds(child.taskID));
      }
    });
    return childIds;
  };

  const handleDelete = () => {
    if (selectedRows.length === 0) {
      alert('삭제할 항목을 선택해주세요.');
      return;
    }

    if (window.confirm(`선택한 ${selectedRows.length}개의 항목을 삭제하시겠습니까?`)) {
      // 선택된 항목과 그 하위 항목들도 함께 삭제
      const idsToDelete = new Set(selectedRows);
      
      // 하위 항목들도 찾아서 추가
      selectedRows.forEach(id => {
        const item = data.find(d => d.taskID === id);
        if (item && item.hasChildren) {
          const childIds = collectAllChildIds(id);
          childIds.forEach(childId => idsToDelete.add(childId));
        }
      });

      // 삭제할 항목들을 제외한 나머지만 남김
      const filteredData = data.filter(item => !idsToDelete.has(item.taskID));
      setData(filteredData);
      setSelectedRows([]);
      
      if (treeGridRef.current) {
        treeGridRef.current.clearSelection();
      }
    }
  };

  const handleRowSelected = (args: any) => {
    if (args.data) {
      const rowId = (args.data as TreeBoardItem).taskID;
      const item = args.data as TreeBoardItem;
      
      // 선택된 행을 상태에 추가
      if (!selectedRows.includes(rowId)) {
        const newSelectedRows = [...selectedRows, rowId];
        
        // 상위 노드인 경우 하위 노드들도 자동 선택
        if (item.hasChildren) {
          const childIds = collectAllChildIds(rowId);
          childIds.forEach(childId => {
            if (!newSelectedRows.includes(childId)) {
              newSelectedRows.push(childId);
            }
          });
          
          // TreeGrid에서 하위 노드들도 선택 상태로 만들기
          setTimeout(() => {
            if (treeGridRef.current) {
              childIds.forEach(childId => {
                const rowIndex = data.findIndex(d => d.taskID === childId);
                if (rowIndex !== -1) {
                  treeGridRef.current?.selectRow(rowIndex);
                }
              });
            }
          }, 0);
        }
        
        setSelectedRows(newSelectedRows);
      }
    }
  };

  const handleRowDeselected = (args: any) => {
    if (args.data) {
      const rowId = (args.data as TreeBoardItem).taskID;
      const item = args.data as TreeBoardItem;
      
      // 해제된 행을 상태에서 제거
      let newSelectedRows = selectedRows.filter(id => id !== rowId);
      
      // 상위 노드인 경우 하위 노드들도 자동 해제
      if (item.hasChildren) {
        const childIds = collectAllChildIds(rowId);
        newSelectedRows = newSelectedRows.filter(id => !childIds.includes(id));
        
        // TreeGrid에서 하위 노드들도 해제 상태로 만들기
        setTimeout(() => {
          if (treeGridRef.current) {
            childIds.forEach(childId => {
              const rowIndex = data.findIndex(d => d.taskID === childId);
              if (rowIndex !== -1) {
                treeGridRef.current?.selectRow(rowIndex, false);
              }
            });
          }
        }, 0);
      }
      
      setSelectedRows(newSelectedRows);
    }
  };

  const toolbarOptions: ToolbarItems[] = ['Delete'];

  const handleToolbarClick = (args: any) => {
    if (args.item.text === 'Delete') {
      handleDelete();
    }
  };

  return (
    <div className="tree-board-container">
      <div className="board-header">
        <h2>게시판</h2>
        <button 
          className="delete-button" 
          onClick={handleDelete}
          disabled={selectedRows.length === 0}
        >
          선택 삭제 ({selectedRows.length})
        </button>
      </div>
      
      <TreeGridComponent
        ref={treeGridRef}
        dataSource={data}
        allowPaging={true}
        pageSettings={pageSettings}
        allowSelection={true}
        selectionSettings={selectionSettings}
        treeColumnIndex={1}
        idMapping="taskID"
        parentIdMapping="parentID"
        rowSelected={handleRowSelected}
        rowDeselected={handleRowDeselected}
        toolbar={toolbarOptions}
        toolbarClick={handleToolbarClick}
        height={600}
        expandStateMapping="expanded"
      >
        <ColumnsDirective>
          <ColumnDirective 
            type="checkbox" 
            width="50" 
            allowFiltering={false}
            allowSorting={false}
          />
          <ColumnDirective 
            field="taskName" 
            headerText="제목" 
            width="300"
            textAlign="Left"
          />
          <ColumnDirective 
            field="author" 
            headerText="작성자" 
            width="120"
            textAlign="Center"
          />
          <ColumnDirective 
            field="date" 
            headerText="작성일" 
            width="120"
            textAlign="Center"
          />
          <ColumnDirective 
            field="views" 
            headerText="조회수" 
            width="100"
            textAlign="Center"
          />
        </ColumnsDirective>
        <Inject services={[Page, Selection, Toolbar]} />
      </TreeGridComponent>
    </div>
  );
};

export default TreeBoard;

