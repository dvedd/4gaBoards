import React, { useEffect, useId, useState } from 'react';
import { useTranslation } from 'react-i18next';
import PropTypes from 'prop-types';

import { Button, ButtonVariant } from '../../Utils';

import * as s from './BoardRolesEditor.module.scss';

const labels = { create: 'addCard', edit: 'editCard', move: 'moveCard_title', delete: 'deleteCard', comment: 'canComment' };
const emptyRole = () => ({ name: '', columnLimit: null, permissions: { create: false, edit: false, move: false, delete: false, comment: false } });

function ColumnFields({ role, onChange }) {
  const [t] = useTranslation();
  const id = useId();
  return (
    <>
      <label htmlFor={`${id}-limit`}>
        {t('common.lists')} (N)
        <input
          id={`${id}-limit`}
          aria-label={t('common.lists')}
          type="number"
          min="1"
          max="2147483647"
          step="1"
          value={role.columnLimit ?? ''}
          disabled={role.columnLimit === null}
          onChange={(e) => onChange({ ...role, columnLimit: Number(e.target.value) })}
        />
      </label>
      <label htmlFor={`${id}-all`}>
        <input id={`${id}-all`} type="checkbox" checked={role.columnLimit === null} onChange={(e) => onChange({ ...role, columnLimit: e.target.checked ? null : 1 })} />
        {t('common.all')}
      </label>
    </>
  );
}

function RoleFields({ role, onChange }) {
  const [t] = useTranslation();
  const id = useId();
  return (
    <>
      <input aria-label={t('common.name')} value={role.name} maxLength={200} onChange={(e) => onChange({ ...role, name: e.target.value })} required />
      {Object.entries(labels).map(([key, label]) => (
        <label key={key} htmlFor={`${id}-${key}`}>
          <input id={`${id}-${key}`} type="checkbox" checked={role.permissions[key]} onChange={(e) => onChange({ ...role, permissions: { ...role.permissions, [key]: e.target.checked } })} />
          {t(`common.${label}`)}
        </label>
      ))}
      <ColumnFields role={role} onChange={onChange} />
    </>
  );
}

ColumnFields.propTypes = { role: PropTypes.object.isRequired, onChange: PropTypes.func.isRequired }; // eslint-disable-line react/forbid-prop-types

RoleFields.propTypes = { role: PropTypes.object.isRequired, onChange: PropTypes.func.isRequired }; // eslint-disable-line react/forbid-prop-types

function RoleRow({ role, onChange, onDelete }) {
  const [t] = useTranslation();
  return (
    <fieldset>
      <RoleFields role={role} onChange={onChange} />
      <Button type="button" variant={ButtonVariant.Default} disabled={role.assignmentCount > 0} onClick={onDelete}>
        {t('common.delete')}
      </Button>
    </fieldset>
  );
}

RoleRow.propTypes = { role: PropTypes.object.isRequired, onChange: PropTypes.func.isRequired, onDelete: PropTypes.func.isRequired }; // eslint-disable-line react/forbid-prop-types

function RoleButtons({ onAdd }) {
  const [t] = useTranslation();
  return (
    <>
      <Button type="button" variant={ButtonVariant.Default} onClick={onAdd}>
        {t('common.add')}
      </Button>
      <Button type="submit" variant={ButtonVariant.Submit}>
        {t('common.save')}
      </Button>
    </>
  );
}

RoleButtons.propTypes = { onAdd: PropTypes.func.isRequired };

function BoardRolesEditor({ roles, onSave }) {
  const [t] = useTranslation();
  const [draft, setDraft] = useState(roles);
  useEffect(() => setDraft(roles), [roles]);

  const count = roles.filter((role) => JSON.stringify(role) !== JSON.stringify(draft.find((item) => item.id === role.id))).reduce((total, role) => total + (role.assignmentCount || 0), 0);
  const save = (event) => {
    event.preventDefault();
    onSave(draft);
  };

  return (
    <form className={s.wrapper} onSubmit={save}>
      <h3>
        {t('common.editPermissions')} ({count})
      </h3>
      {draft.map((role, index) => (
        <RoleRow key={role.id || `new:${index}`} role={role} onChange={(next) => setDraft(draft.map((item, i) => (i === index ? next : item)))} onDelete={() => setDraft(draft.filter((_, i) => i !== index))} />
      ))}
      <RoleButtons onAdd={() => setDraft([...draft, emptyRole()])} />
    </form>
  );
}

BoardRolesEditor.propTypes = { roles: PropTypes.array.isRequired, onSave: PropTypes.func.isRequired }; // eslint-disable-line react/forbid-prop-types

export default BoardRolesEditor;
