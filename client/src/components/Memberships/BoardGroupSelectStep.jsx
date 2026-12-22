import React, { useEffect, useRef, useState } from 'react';
import PropTypes from 'prop-types';

import MembershipPermissionsSelectStep from '../../containers/MembershipPermissionsSelectStepContainer';
import DeleteStep from '../DeleteStep';
import { Button, ButtonVariant, Icon, IconSize, IconType, Popup } from '../Utils';
import GroupBadge from './GroupBadge';

import * as s from './BoardGroupSelectStep.module.scss';

function GroupPermissions({ group, boardId, saving, onOperation, onBack, onClose }) {
  const assignment = group.boards.find((board) => board.boardId === boardId);
  return (
    <MembershipPermissionsSelectStep
      defaultData={assignment}
      title="common.editPermissions"
      onBack={onBack}
      onClose={onClose}
      onSelect={(data) => {
        if (!saving) onOperation({ operation: assignment ? 'updateBoard' : 'assignBoard', id: assignment?.id || group.id, ...(!assignment && { boardId }), roleId: data.roleId, columnLimit: data.columnLimit });
      }}
    />
  );
}
GroupPermissions.propTypes = {
  group: PropTypes.object.isRequired, // eslint-disable-line react/forbid-prop-types
  boardId: PropTypes.string.isRequired,
  saving: PropTypes.bool.isRequired,
  onOperation: PropTypes.func.isRequired,
  onBack: PropTypes.func.isRequired,
  onClose: PropTypes.func.isRequired,
};

function GroupRow({ group, assignment, saving, onSelect, onDelete }) {
  const deleteTitle = `Удалить группу с доски: ${group.name}`;
  return (
    <div className={s.row}>
      <Button type="button" className={s.select} variant={ButtonVariant.Popup} disabled={saving} onClick={() => onSelect(group.id)}>
        <GroupBadge name={group.name} color={group.color} /> · {group.userIds.length}
        {assignment && ' ✓'}
      </Button>
      {assignment && (
        <Button type="button" className={s.delete} variant={ButtonVariant.Icon} title={deleteTitle} aria-label={deleteTitle} disabled={saving} onClick={() => onDelete(assignment.id)}>
          <Icon type={IconType.Trash} size={IconSize.Size14} />
        </Button>
      )}
    </div>
  );
}
GroupRow.propTypes = { group: PropTypes.object.isRequired, assignment: PropTypes.object, saving: PropTypes.bool.isRequired, onSelect: PropTypes.func.isRequired, onDelete: PropTypes.func.isRequired }; // eslint-disable-line react/forbid-prop-types
GroupRow.defaultProps = { assignment: undefined };

function GroupList({ groups, boardId, saving, onSelect, onDelete }) {
  return (
    <div className={s.groups}>
      {groups.map((group) => (
        <GroupRow key={group.id} group={group} assignment={group.boards.find((board) => board.boardId === boardId)} saving={saving} onSelect={onSelect} onDelete={onDelete} />
      ))}
      {groups.length === 0 && <p>Создайте группу в настройках → Группы.</p>}
    </div>
  );
}
GroupList.propTypes = { groups: PropTypes.array.isRequired, boardId: PropTypes.string.isRequired, saving: PropTypes.bool.isRequired, onSelect: PropTypes.func.isRequired, onDelete: PropTypes.func.isRequired }; // eslint-disable-line react/forbid-prop-types

function GroupLoading() {
  return (
    <>
      <Popup.Header>Группы</Popup.Header>
      <Popup.Content>
        <p>Сохранение…</p>
      </Popup.Content>
    </>
  );
}

function GroupSelection({ groups, boardId, saving, error, onBack, onSelect, onDelete }) {
  return (
    <>
      <Popup.Header onBack={onBack}>Группы</Popup.Header>
      <Popup.Content>
        {error && <p role="alert">Не удалось сохранить изменения группы.</p>}
        <GroupList groups={groups} boardId={boardId} saving={saving} onSelect={onSelect} onDelete={onDelete} />
        <p className={s.hint}>
          <span>Выберите группу и задайте роль и N.</span>
          <span>Первое добавление заменит права участников.</span>
        </p>
      </Popup.Content>
    </>
  );
}
GroupSelection.propTypes = {
  groups: PropTypes.array.isRequired, // eslint-disable-line react/forbid-prop-types
  boardId: PropTypes.string.isRequired,
  saving: PropTypes.bool.isRequired,
  error: PropTypes.bool.isRequired,
  onBack: PropTypes.func.isRequired,
  onSelect: PropTypes.func.isRequired,
  onDelete: PropTypes.func.isRequired,
};

function useGroupOperation({ groups, saving, error, onOperation, onClose }) {
  const pending = useRef(false);
  useEffect(() => {
    if (pending.current && !saving) {
      pending.current = false;
      if (!error) onClose();
    }
  }, [groups, saving, error, onClose]);
  return (data) => {
    pending.current = true;
    onOperation(data);
  };
}

function GroupRemoval({ id, onBack, onOperation }) {
  return (
    <DeleteStep
      title="Удалить группу с доски"
      content="Все участники группы потеряют доступ к этой доске, включая личные изменения роли."
      buttonContent="Удалить"
      onBack={onBack}
      onConfirm={() => onOperation({ operation: 'removeBoard', id })}
    />
  );
}
GroupRemoval.propTypes = { id: PropTypes.string.isRequired, onBack: PropTypes.func.isRequired, onOperation: PropTypes.func.isRequired };

function GroupEditing({ group, boardId, error, onOperation, onBack }) {
  return (
    <>
      {error && <p role="alert">Не удалось сохранить изменения группы.</p>}
      <GroupPermissions group={group} boardId={boardId} saving={false} onOperation={onOperation} onBack={onBack} onClose={() => {}} />
    </>
  );
}
GroupEditing.propTypes = {
  group: PropTypes.object.isRequired, // eslint-disable-line react/forbid-prop-types
  boardId: PropTypes.string.isRequired,
  error: PropTypes.bool.isRequired,
  onOperation: PropTypes.func.isRequired,
  onBack: PropTypes.func.isRequired,
};

function BoardGroupSelectStep({ groups, boardId, saving, error, onFetch, onOperation, onBack, onClose, initialGroupId }) {
  const [selectedId, setSelectedId] = useState(initialGroupId);
  useEffect(() => {
    if (initialGroupId) setSelectedId(initialGroupId);
  }, [initialGroupId]);
  const [deleteId, setDeleteId] = useState(null);
  const operation = useGroupOperation({ groups, saving, error, onOperation, onClose });
  useEffect(() => {
    onFetch();
  }, [onFetch]);
  const group = groups.find((item) => item.id === selectedId);
  const back = () => {
    if (initialGroupId && !deleteId) {
      onBack();
      return;
    }
    setSelectedId(null);
    setDeleteId(null);
  };
  if (saving) return <GroupLoading />;
  if (deleteId) return <GroupRemoval id={deleteId} onBack={back} onOperation={operation} />;
  if (group) return <GroupEditing group={group} boardId={boardId} error={error} onOperation={operation} onBack={back} />;

  return <GroupSelection groups={groups} boardId={boardId} saving={saving} error={error} onBack={onBack} onSelect={setSelectedId} onDelete={setDeleteId} />;
}
BoardGroupSelectStep.propTypes = {
  initialGroupId: PropTypes.string,
  groups: PropTypes.array.isRequired, // eslint-disable-line react/forbid-prop-types
  boardId: PropTypes.string.isRequired,
  saving: PropTypes.bool.isRequired,
  error: PropTypes.bool.isRequired,
  onFetch: PropTypes.func.isRequired,
  onOperation: PropTypes.func.isRequired,
  onBack: PropTypes.func.isRequired,
  onClose: PropTypes.func.isRequired,
};

BoardGroupSelectStep.defaultProps = { initialGroupId: null };

export default React.memo(BoardGroupSelectStep);
