import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import clsx from 'clsx';
import PropTypes from 'prop-types';

import { Button, ButtonVariant, Popup } from '../Utils';

import * as s from './MembershipPermissionsSelectStep.module.scss';

function ColumnLimit({ value, onChange }) {
  const [t] = useTranslation();
  return (
    <div className={s.limit}>
      <label htmlFor="membership-column-limit">
        {t('common.availableColumns')}
        <input id="membership-column-limit" type="number" min="1" max="2147483647" step="1" value={value ?? ''} disabled={value === null} onChange={(event) => onChange(Number(event.target.value))} />
      </label>
      <label htmlFor="membership-all-columns" className={s.allColumns}>
        <input id="membership-all-columns" type="checkbox" checked={value === null} onChange={(event) => onChange(event.target.checked ? null : 1)} />
        {t('common.allColumns')}
      </label>
    </div>
  );
}
ColumnLimit.propTypes = { value: PropTypes.number, onChange: PropTypes.func.isRequired };
ColumnLimit.defaultProps = { value: null };

function RoleChoice({ role, selected, onSelect }) {
  const [t] = useTranslation();
  return (
    <Button type="button" variant={ButtonVariant.Popup} className={clsx(s.choice, selected && s.selected)} aria-pressed={selected} onClick={onSelect}>
      <span className={s.menuItemTitle}>{role.name.startsWith('common.') ? t(role.name) : role.name}</span>
      {role.description && <span className={s.menuItemDescription}>{role.description}</span>}
    </Button>
  );
}
RoleChoice.propTypes = { role: PropTypes.object.isRequired, selected: PropTypes.bool.isRequired, onSelect: PropTypes.func.isRequired }; // eslint-disable-line react/forbid-prop-types

function MembershipPermissionsSelectStep({ roles, defaultData, title, buttonContent, onSelect, onBack, onClose }) {
  const [t] = useTranslation();
  const [data, setData] = useState(() => ({ role: 'editor', columnLimit: null, canComment: false, ...defaultData }));
  const selected = roles.find((role) => (data.roleId ? role.id === data.roleId : role.builtinKey === data.role));
  const valid = data.columnLimit === null || (Number.isInteger(data.columnLimit) && data.columnLimit > 0 && data.columnLimit <= 2147483647);
  const save = () => {
    if (!valid || !selected) return;
    onSelect({ ...data, roleId: selected.id, role: selected.builtinKey || 'editor' });
    onClose();
  };

  return (
    <>
      <Popup.Header onBack={onBack}>{t(title, { context: 'title' })}</Popup.Header>
      <Popup.Content>
        <div className={s.choices}>
          {roles.map((role) => (
            <RoleChoice key={role.id} role={role} selected={selected?.id === role.id} onSelect={() => setData({ ...data, roleId: role.id, role: role.builtinKey || 'editor' })} />
          ))}
        </div>
        <ColumnLimit value={data.columnLimit} onChange={(columnLimit) => setData({ ...data, columnLimit })} />
        <div className={s.controls}>
          <Button type="button" variant={ButtonVariant.Submit} content={t(buttonContent)} disabled={!valid || !selected} onClick={save} />
        </div>
      </Popup.Content>
    </>
  );
}
MembershipPermissionsSelectStep.propTypes = {
  roles: PropTypes.array.isRequired, // eslint-disable-line react/forbid-prop-types
  defaultData: PropTypes.object, // eslint-disable-line react/forbid-prop-types
  title: PropTypes.string,
  buttonContent: PropTypes.string,
  onSelect: PropTypes.func.isRequired,
  onBack: PropTypes.func.isRequired,
  onClose: PropTypes.func.isRequired,
};
MembershipPermissionsSelectStep.defaultProps = { defaultData: undefined, title: 'common.selectPermissions', buttonContent: 'common.save' };

export default React.memo(MembershipPermissionsSelectStep);
