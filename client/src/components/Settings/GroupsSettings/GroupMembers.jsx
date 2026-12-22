import React, { useState } from 'react';
import PropTypes from 'prop-types';

import DeletePopup from '../../DeletePopup';
import { Button, ButtonVariant } from '../../Utils';

import * as s from './GroupsSettings.module.scss';

function AddGroupMember({ users, saving, onAdd }) {
  const [userId, setUserId] = useState('');
  const valid = users.some((user) => user.id === userId);
  const add = () => {
    if (!valid) return;
    onAdd(userId);
    setUserId('');
  };

  return (
    <div className={s.addMember}>
      <select aria-label="Добавить пользователя в группу" value={userId} disabled={saving} onChange={(event) => setUserId(event.target.value)}>
        <option value="">Выберите пользователя</option>
        {users.map((user) => (
          <option key={user.id} value={user.id}>
            {user.name} ({user.email || user.username})
          </option>
        ))}
      </select>
      <Button type="button" variant={ButtonVariant.Default} disabled={saving || !valid} onClick={add}>
        Добавить
      </Button>
    </div>
  );
}
AddGroupMember.propTypes = { users: PropTypes.array.isRequired, saving: PropTypes.bool.isRequired, onAdd: PropTypes.func.isRequired }; // eslint-disable-line react/forbid-prop-types

function GroupMember({ user, saving, onRemove }) {
  return (
    <li>
      <span>
        {user.name}
        <small>{user.email || user.username}</small>
      </span>
      <DeletePopup title="Удалить участника" content="Участник потеряет доступ ко всем доскам группы, включая личные изменения роли." buttonContent="Удалить" onConfirm={onRemove}>
        <Button type="button" variant={ButtonVariant.NoBackground} disabled={saving}>
          Удалить
        </Button>
      </DeletePopup>
    </li>
  );
}
GroupMember.propTypes = { user: PropTypes.object.isRequired, saving: PropTypes.bool.isRequired, onRemove: PropTypes.func.isRequired }; // eslint-disable-line react/forbid-prop-types

function GroupMembers({ group, groups, users, saving, onOperation }) {
  const occupied = new Set(groups.flatMap((item) => item.userIds));
  const available = users.filter((user) => !user.isAdmin && !user.deletedAt && !occupied.has(user.id));
  const members = users.filter((user) => group.userIds.includes(user.id));

  return (
    <section className={s.members} aria-label="Участники группы">
      <h3>Участники группы ({group.userIds.length})</h3>
      <AddGroupMember users={available} saving={saving} onAdd={(userId) => onOperation({ operation: 'addMember', id: group.id, userId })} />
      <ul className={s.memberList}>
        {members.map((user) => (
          <GroupMember key={user.id} user={user} saving={saving} onRemove={() => onOperation({ operation: 'removeMember', id: group.id, userId: user.id })} />
        ))}
      </ul>
      <p className={s.hint}>Администраторы не входят в группы. Пользователь может состоять только в одной группе. Добавление сразу выдаёт доступ ко всем доскам группы.</p>
    </section>
  );
}
GroupMembers.propTypes = { group: PropTypes.object.isRequired, groups: PropTypes.array.isRequired, users: PropTypes.array.isRequired, saving: PropTypes.bool.isRequired, onOperation: PropTypes.func.isRequired }; // eslint-disable-line react/forbid-prop-types

export default React.memo(GroupMembers);
