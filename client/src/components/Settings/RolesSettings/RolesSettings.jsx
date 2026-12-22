import React, { useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import PropTypes from 'prop-types';

import BoardRolesEditor from './BoardRolesEditor';

import * as s from '../SettingsShared.module.scss';

function RolesSettings({ roles, saving, error, disabled, onFetch, onSave }) {
  const [t] = useTranslation();
  useEffect(() => {
    onFetch();
  }, [onFetch]);

  return (
    <div className={s.wrapper}>
      <header className={s.header}>
        <h2 className={s.headerText}>{t('common.roles')}</h2>
      </header>
      <BoardRolesEditor roles={roles} saving={saving || disabled} error={error} onSave={onSave} />
    </div>
  );
}

RolesSettings.propTypes = {
  roles: PropTypes.array.isRequired, // eslint-disable-line react/forbid-prop-types
  saving: PropTypes.bool.isRequired,
  error: PropTypes.bool.isRequired,
  disabled: PropTypes.bool.isRequired,
  onFetch: PropTypes.func.isRequired,
  onSave: PropTypes.func.isRequired,
};

export default React.memo(RolesSettings);
