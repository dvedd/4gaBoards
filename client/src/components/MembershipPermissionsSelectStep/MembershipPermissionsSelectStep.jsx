import React, { useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import clsx from 'clsx';
import PropTypes from 'prop-types';

import { Button, ButtonVariant, Popup } from '../Utils';
import MembershipAccessSummary from './MembershipAccessSummary';

import * as s from './MembershipPermissionsSelectStep.module.scss';

function ColumnNumber({ value, readOnly, onChange }) {
  return (
    <input id="membership-column-limit" type="number" min="1" max="2147483647" step="1" value={value ?? ''} disabled={readOnly || value === null} onChange={(event) => onChange(Number(event.target.value))} />
  );
}
ColumnNumber.propTypes = { readOnly: PropTypes.bool.isRequired, value: PropTypes.number, onChange: PropTypes.func.isRequired };
ColumnNumber.defaultProps = { value: null };

function ColumnLimit({ value, readOnly, onChange }) {
  const [t] = useTranslation();
  return (
    <div className={s.limit}>
      <label htmlFor="membership-column-limit">
        {t('common.availableColumns')}
        <ColumnNumber value={value} readOnly={readOnly} onChange={onChange} />
      </label>
      <label htmlFor="membership-all-columns" className={s.allColumns}>
        <input id="membership-all-columns" type="checkbox" disabled={readOnly} checked={value === null} onChange={(event) => onChange(event.target.checked ? null : 3)} />
        {t('common.allColumns')}
      </label>
      {readOnly && <span>Задаётся для группы на этой доске.</span>}
    </div>
  );
}
ColumnLimit.propTypes = { readOnly: PropTypes.bool, value: PropTypes.number, onChange: PropTypes.func.isRequired };
ColumnLimit.defaultProps = { readOnly: false, value: null };

function RoleChoice({ role, selected, onSelect }) {
  const [t] = useTranslation();
  return (
    <Button type="button" variant={ButtonVariant.Popup} className={clsx(s.choice, selected && s.selected)} aria-pressed={selected} onClick={onSelect}>
      <span className={s.menuItemTitle}>
        <span className={s.roleDot} style={{ backgroundColor: role.color || '#eab308' }} aria-hidden="true" />
        {role.name.startsWith('common.') ? t(role.name) : role.name}
      </span>
      {role.description && <span className={s.menuItemDescription}>{role.description}</span>}
    </Button>
  );
}
RoleChoice.propTypes = { role: PropTypes.object.isRequired, selected: PropTypes.bool.isRequired, onSelect: PropTypes.func.isRequired }; // eslint-disable-line react/forbid-prop-types

function useSaveCompletion({ saveVersion, error, closeOnSave, onClose }) {
  const pending = useRef(null);
  useEffect(() => {
    if (pending.current === null || closeOnSave || pending.current === saveVersion) return;
    pending.current = null;
    if (!error) onClose();
  }, [saveVersion, error, closeOnSave, onClose]);
  return () => {
    pending.current = saveVersion;
  };
}

function usePermissionsDraft({ roles, defaultData, hideColumnLimit, onSelect, onClose, closeOnSave, saving, error, saveVersion }) {
  const { role = 'viewer', roleId, columnLimit = defaultData ? null : 3, canComment = false } = defaultData || {};
  const [data, setData] = useState(() => ({ role, roleId, columnLimit, canComment: canComment === true }));
  const complete = useSaveCompletion({ saveVersion, error, closeOnSave, onClose });
  useEffect(() => {
    if (error || saving) return;
    setData({ role, roleId, columnLimit, canComment: canComment === true });
  }, [role, roleId, columnLimit, canComment, error, saving]);
  const selected = roles.find((candidate) => (data.roleId ? candidate.id === data.roleId : candidate.builtinKey === data.role));
  const valid = data.columnLimit === null || (Number.isInteger(data.columnLimit) && data.columnLimit > 0 && data.columnLimit <= 2147483647);
  const save = () => {
    if (!valid || !selected || saving) return;
    complete();
    onSelect({
      roleId: selected.id,
      role: selected.builtinKey || 'editor',
      ...(!hideColumnLimit && { columnLimit: data.columnLimit }),
      ...(selected.builtinKey === 'viewer' && { canComment: data.canComment === true }),
    });
    if (closeOnSave) onClose();
  };

  return { data, setData, selected, valid, save };
}

function RoleChoices({ roles, selected, data, onChange }) {
  return (
    <div className={s.choices}>
      {roles.map((role) => (
        <RoleChoice key={role.id} role={role} selected={selected?.id === role.id} onSelect={() => onChange({ ...data, roleId: role.id, role: role.builtinKey || 'editor' })} />
      ))}
    </div>
  );
}
RoleChoices.propTypes = { roles: PropTypes.array.isRequired, selected: PropTypes.object, data: PropTypes.object.isRequired, onChange: PropTypes.func.isRequired }; // eslint-disable-line react/forbid-prop-types
RoleChoices.defaultProps = { selected: undefined };

function MembershipPermissionsSelectStep({ roles, defaultData, title, buttonContent, hideColumnLimit, onSelect, onBack, onClose, saving, error, closeOnSave, saveVersion }) {
  const [t] = useTranslation();
  const { data, setData, selected, valid, save } = usePermissionsDraft({ roles, defaultData, hideColumnLimit, onSelect, onClose, saving, error, closeOnSave, saveVersion });

  return (
    <>
      <Popup.Header onBack={onBack}>{t(title, { context: 'title' })}</Popup.Header>
      <Popup.Content>
        {error && <p role="alert">Не удалось сохранить права. Проверьте настройки и повторите сохранение.</p>}
        {defaultData && <MembershipAccessSummary data={defaultData} roles={roles} />}
        <fieldset className={s.fields} disabled={saving}>
          <RoleChoices roles={roles} selected={selected} data={data} onChange={setData} />
          <ColumnLimit readOnly={hideColumnLimit} value={data.columnLimit} onChange={(columnLimit) => setData({ ...data, columnLimit })} />
        </fieldset>
        <div className={s.controls}>
          <Button type="button" variant={ButtonVariant.Submit} content={t(buttonContent)} disabled={saving || !valid || !selected} onClick={save} />
        </div>
      </Popup.Content>
    </>
  );
}
MembershipPermissionsSelectStep.propTypes = {
  saveVersion: PropTypes.number,
  saving: PropTypes.bool,
  error: PropTypes.bool,
  closeOnSave: PropTypes.bool,
  hideColumnLimit: PropTypes.bool,
  roles: PropTypes.array.isRequired, // eslint-disable-line react/forbid-prop-types
  defaultData: PropTypes.object, // eslint-disable-line react/forbid-prop-types
  title: PropTypes.string,
  buttonContent: PropTypes.string,
  onSelect: PropTypes.func.isRequired,
  onBack: PropTypes.func.isRequired,
  onClose: PropTypes.func.isRequired,
};
MembershipPermissionsSelectStep.defaultProps = {
  saveVersion: 0,
  saving: false,
  error: false,
  closeOnSave: true,
  hideColumnLimit: false,
  defaultData: undefined,
  title: 'common.selectPermissions',
  buttonContent: 'common.save',
};

export default React.memo(MembershipPermissionsSelectStep);
