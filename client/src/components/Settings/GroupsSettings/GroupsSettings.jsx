import React, { useEffect, useRef, useState } from 'react';
import PropTypes from 'prop-types';

import GroupBadge from '../../Memberships/GroupBadge';
import { Button, ButtonVariant } from '../../Utils';
import GroupEditor from './GroupEditor';

import * as shared from '../SettingsShared.module.scss';
import * as s from './GroupsSettings.module.scss';

function useGroupSelection({ groups, saving, error, onFetch, onOperation }) {
  const [selectedId, setSelectedId] = useState(null);
  const pendingCreate = useRef(null);
  useEffect(() => {
    onFetch();
  }, [onFetch]);
  useEffect(() => {
    if (saving || !pendingCreate.current) return;
    if (!error) setSelectedId(groups.find((group) => !pendingCreate.current.includes(group.id))?.id || null);
    pendingCreate.current = null;
  }, [groups, saving, error]);
  const operation = (data) => {
    if (data.operation === 'createGroup') pendingCreate.current = groups.map((group) => group.id);
    onOperation(data);
  };

  return { selectedId, setSelectedId, operation };
}

function GroupNavigation({ groups, selectedId, saving, onSelect }) {
  return (
    <aside className={s.navigation}>
      <Button type="button" variant={ButtonVariant.Default} disabled={saving} onClick={() => onSelect(null)}>
        Добавить группу
      </Button>
      {groups.map((group) => (
        <Button key={group.id} type="button" variant={ButtonVariant.NoBackground} aria-pressed={selectedId === group.id} disabled={saving} onClick={() => onSelect(group.id)}>
          <GroupBadge name={group.name} color={group.color} />
          <small>Участники: {group.userIds.length}</small>
        </Button>
      ))}
    </aside>
  );
}
GroupNavigation.propTypes = { groups: PropTypes.array.isRequired, selectedId: PropTypes.string, saving: PropTypes.bool.isRequired, onSelect: PropTypes.func.isRequired }; // eslint-disable-line react/forbid-prop-types
GroupNavigation.defaultProps = { selectedId: null };

function GroupsSettings(props) {
  const { groups, users, saving, error, onFetch, onOperation } = props;
  const { selectedId, setSelectedId, operation } = useGroupSelection({ groups, saving, error, onFetch, onOperation });
  return (
    <div className={shared.wrapper}>
      <header className={shared.header}>
        <h2 className={shared.headerText}>Группы</h2>
      </header>
      {error && (
        <p className={s.error} role="alert">
          Не удалось сохранить изменения группы. Проверьте, что пользователь не администратор и не состоит в другой группе.
        </p>
      )}
      <div className={s.layout} aria-busy={saving}>
        <GroupNavigation groups={groups} selectedId={selectedId} saving={saving} onSelect={setSelectedId} />
        <GroupEditor key={selectedId || 'new'} group={groups.find((group) => group.id === selectedId)} groups={groups} users={users} saving={saving} onOperation={operation} />
      </div>
    </div>
  );
}
GroupsSettings.propTypes = {
  groups: PropTypes.array.isRequired, // eslint-disable-line react/forbid-prop-types
  users: PropTypes.array.isRequired, // eslint-disable-line react/forbid-prop-types
  saving: PropTypes.bool.isRequired,
  error: PropTypes.bool.isRequired,
  onFetch: PropTypes.func.isRequired,
  onOperation: PropTypes.func.isRequired,
};

export default React.memo(GroupsSettings);
