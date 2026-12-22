import React, { useEffect, useId, useState } from 'react';
import { useTranslation } from 'react-i18next';
import PropTypes from 'prop-types';

import { Button, ButtonVariant, IconType } from '../../Utils';

import * as s from './BoardRolesEditor.module.scss';

const cardLabels = { create: 'addCard', edit: 'editCard', move: 'moveCard_title', delete: 'deleteCard', comment: 'canComment' };
const columnLabels = { listCreate: 'addList', listEdit: 'edit', listMove: 'move', listDelete: 'deleteList', ignoreColumnLimit: 'ignoreColumnLimit' };
const emptyRole = () => ({ name: '', description: '', permissions: Object.fromEntries([...Object.keys(cardLabels), ...Object.keys(columnLabels)].map((key) => [key, false])) });
const roleProps = { role: PropTypes.object.isRequired, onChange: PropTypes.func.isRequired }; // eslint-disable-line react/forbid-prop-types

function PermissionGroup({ role, labels, title, onChange }) {
  const [t] = useTranslation();
  const id = useId();
  return (
    <fieldset className={s.permissions}>
      <legend>{title}</legend>
      {Object.entries(labels).map(([key, label]) => (
        <label key={key} htmlFor={`${id}-${key}`} className={s.permission}>
          <input id={`${id}-${key}`} type="checkbox" checked={!!role.permissions[key]} onChange={(event) => onChange({ ...role, permissions: { ...role.permissions, [key]: event.target.checked } })} />
          <span>{t(`common.${label}`, { context: 'title' })}</span>
        </label>
      ))}
    </fieldset>
  );
}
PermissionGroup.propTypes = { ...roleProps, labels: PropTypes.object.isRequired, title: PropTypes.string.isRequired }; // eslint-disable-line react/forbid-prop-types

function RoleFields({ role, onChange }) {
  const [t] = useTranslation();
  const id = useId();
  const name = role.name.startsWith('common.') ? t(role.name) : role.name;
  return (
    <div className={s.fields}>
      <label htmlFor={`${id}-name`}>
        {t('common.name')}
        <input aria-label={t('common.name')} id={`${id}-name`} value={name} maxLength={200} onChange={(event) => onChange({ ...role, name: event.target.value })} required />
      </label>
      <label htmlFor={`${id}-description`}>
        {t('common.roleDescription')}
        <textarea
          aria-label={t('common.roleDescription')}
          id={`${id}-description`}
          value={role.description || ''}
          maxLength={2000}
          rows={2}
          onChange={(event) => onChange({ ...role, description: event.target.value })}
        />
      </label>
    </div>
  );
}
RoleFields.propTypes = roleProps;

function RoleRow({ role, onChange, onDelete }) {
  const [t] = useTranslation();
  return (
    <article className={s.role}>
      <RoleFields role={role} onChange={onChange} />
      <div className={s.groups}>
        <PermissionGroup role={role} onChange={onChange} labels={cardLabels} title={t('common.card')} />
        <PermissionGroup role={role} onChange={onChange} labels={columnLabels} title={t('common.list')} />
      </div>
      {!role.builtinKey && (
        <Button type="button" variant={ButtonVariant.DefaultBorder} className={s.delete} content={t('common.delete')} icon={IconType.Trash} disabled={role.assignmentCount > 0} onClick={onDelete} />
      )}
    </article>
  );
}
RoleRow.propTypes = { ...roleProps, onDelete: PropTypes.func.isRequired };

function RoleActions({ dirty, valid, saving, onAdd, onReset, onSave }) {
  const [t] = useTranslation();
  return (
    <div className={s.actions}>
      <Button type="button" variant={ButtonVariant.DefaultBorder} className={s.add} content={t('common.addRole')} icon={IconType.Plus} disabled={saving} onClick={onAdd} />
      <div className={s.saveActions}>
        <Button type="button" variant={ButtonVariant.DefaultBorder} content={t('common.cancel')} disabled={!dirty || saving} onClick={onReset} />
        <Button type="button" variant={ButtonVariant.Submit} content={t('common.saveChanges')} disabled={!dirty || !valid || saving} onClick={onSave} />
      </div>
    </div>
  );
}
RoleActions.propTypes = {
  dirty: PropTypes.bool.isRequired,
  valid: PropTypes.bool.isRequired,
  saving: PropTypes.bool.isRequired,
  onAdd: PropTypes.func.isRequired,
  onReset: PropTypes.func.isRequired,
  onSave: PropTypes.func.isRequired,
};

function BoardRolesEditor({ roles, saving, error, onSave }) {
  const [t] = useTranslation();
  const [draft, setDraft] = useState(roles);
  useEffect(() => setDraft(roles), [roles]);

  const dirty = JSON.stringify(draft) !== JSON.stringify(roles);
  const valid = draft.every((role) => role.name.trim());
  const update = (index, next) => setDraft(draft.map((role, i) => (i === index ? next : role)));
  return (
    <section className={s.wrapper} aria-label={t('common.roles')} aria-busy={saving}>
      <fieldset className={s.roleList} disabled={saving}>
        {draft.map((role, index) => (
          <RoleRow key={role.id || `new:${index}`} role={role} onChange={(next) => update(index, next)} onDelete={() => setDraft(draft.filter((_, i) => i !== index))} />
        ))}
      </fieldset>
      {error && (
        <p className={s.error} role="alert">
          {t('error.unknownError')}
        </p>
      )}
      <RoleActions dirty={dirty} valid={valid} saving={saving} onAdd={() => setDraft([...draft, emptyRole()])} onReset={() => setDraft(roles)} onSave={() => onSave(draft)} />
    </section>
  );
}
BoardRolesEditor.propTypes = { roles: PropTypes.array.isRequired, saving: PropTypes.bool.isRequired, error: PropTypes.bool.isRequired, onSave: PropTypes.func.isRequired }; // eslint-disable-line react/forbid-prop-types

export default BoardRolesEditor;
