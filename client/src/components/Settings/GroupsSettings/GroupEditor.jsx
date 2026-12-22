import React, { useEffect, useState } from 'react';
import PropTypes from 'prop-types';

import DeletePopup from '../../DeletePopup';
import { Button, ButtonVariant } from '../../Utils';
import GroupMembers from './GroupMembers';

import * as s from './GroupsSettings.module.scss';

function GroupDescription({ value, saving, onChange }) {
  return (
    <label htmlFor="group-description">
      Описание группы
      <textarea id="group-description" aria-label="Описание группы" value={value} maxLength={2000} rows={3} disabled={saving} onChange={(event) => onChange(event.target.value)} />
    </label>
  );
}
GroupDescription.propTypes = { value: PropTypes.string.isRequired, saving: PropTypes.bool.isRequired, onChange: PropTypes.func.isRequired };

function GroupFields({ draft, saving, onChange }) {
  return (
    <div className={s.fields}>
      <label htmlFor="group-name">
        Название группы
        <input id="group-name" aria-label="Название группы" value={draft.name} maxLength={200} disabled={saving} onChange={(event) => onChange({ ...draft, name: event.target.value })} />
      </label>
      <GroupDescription value={draft.description} saving={saving} onChange={(description) => onChange({ ...draft, description })} />
      <label htmlFor="group-color">
        Цвет группы
        <input id="group-color" aria-label="Цвет группы" type="color" value={draft.color} disabled={saving} onChange={(event) => onChange({ ...draft, color: event.target.value })} />
      </label>
    </div>
  );
}
GroupFields.propTypes = { draft: PropTypes.object.isRequired, saving: PropTypes.bool.isRequired, onChange: PropTypes.func.isRequired }; // eslint-disable-line react/forbid-prop-types

function GroupActions({ group, saving, canSave, onSave, onOperation }) {
  return (
    <div className={s.actions}>
      <Button type="button" variant={ButtonVariant.Submit} disabled={saving || !canSave} onClick={onSave}>
        Сохранить изменения
      </Button>
      {group && (
        <DeletePopup
          title="Удалить группу"
          content="Группа будет удалена. Все её участники потеряют доступ к доскам группы, включая личные изменения роли."
          buttonContent="Удалить группу"
          onConfirm={() => onOperation({ operation: 'deleteGroup', id: group.id })}
        >
          <Button type="button" variant={ButtonVariant.NoBackground} disabled={saving}>
            Удалить группу
          </Button>
        </DeletePopup>
      )}
    </div>
  );
}
GroupActions.propTypes = { group: PropTypes.object, saving: PropTypes.bool.isRequired, canSave: PropTypes.bool.isRequired, onSave: PropTypes.func.isRequired, onOperation: PropTypes.func.isRequired }; // eslint-disable-line react/forbid-prop-types
GroupActions.defaultProps = { group: undefined };

function GroupBoards({ boards }) {
  return (
    <section className={s.members}>
      <h3>Доски группы ({boards.length})</h3>
      <ul className={s.memberList}>
        {boards.map((board) => (
          <li key={board.id}>
            <span>
              {board.boardName}
              <small>Доступные колонки (N): {board.columnLimit ?? 'Все колонки'}</small>
            </span>
          </li>
        ))}
      </ul>
      <p className={s.hint}>Добавление группы и настройка роли и N находятся в окне участников нужной доски.</p>
    </section>
  );
}
GroupBoards.propTypes = { boards: PropTypes.array.isRequired }; // eslint-disable-line react/forbid-prop-types

function useGroupDraft(group, onOperation) {
  const { name = '', description = '', color = '#3b82f6' } = group || {};
  const [draft, setDraft] = useState({ name, description, color });
  useEffect(() => {
    setDraft({ name, description, color });
  }, [name, description, color]);
  const dirty = draft.name.trim() !== name || draft.description.trim() !== description || draft.color !== color;
  const save = () => onOperation({ operation: group ? 'updateGroup' : 'createGroup', ...(group && { id: group.id }), ...draft, name: draft.name.trim(), description: draft.description.trim() });

  return { draft, setDraft, dirty, save };
}

function GroupEditor({ group, groups, users, saving, onOperation }) {
  const { draft, setDraft, dirty, save } = useGroupDraft(group, onOperation);
  return (
    <div className={s.editor}>
      <h3>{group ? group.name : 'Добавить группу'}</h3>
      <GroupFields draft={draft} saving={saving} onChange={setDraft} />
      <GroupActions group={group} saving={saving} canSave={!!draft.name.trim() && dirty} onSave={save} onOperation={onOperation} />
      {group && <GroupMembers group={group} groups={groups} users={users} saving={saving} onOperation={onOperation} />}
      {group && <GroupBoards boards={group.boards} />}
    </div>
  );
}
GroupEditor.propTypes = { group: PropTypes.object, groups: PropTypes.array.isRequired, users: PropTypes.array.isRequired, saving: PropTypes.bool.isRequired, onOperation: PropTypes.func.isRequired }; // eslint-disable-line react/forbid-prop-types
GroupEditor.defaultProps = { group: undefined };

export default React.memo(GroupEditor);
