import React from 'react';
import { useTranslation } from 'react-i18next';
import { useSelector } from 'react-redux';
import clsx from 'clsx';
import PropTypes from 'prop-types';

import selectors from '../../selectors';

import * as s from './RoleBadge.module.scss';

const RoleBadge = React.memo(({ role, roleId, className }) => {
  const [t] = useTranslation();
  const customRole = useSelector((state) => selectors.selectCoreSettings(state).boardRoles?.find((item) => (roleId ? item.id === roleId : item.builtinKey === role)));

  if (!role) {
    return null;
  }

  const name = customRole?.name || `common.${role}`;
  const label = name.startsWith('common.') ? t(name, { defaultValue: role }) : name;
  return <span className={clsx(s.wrapper, s[role], className)}>{label}</span>;
});

RoleBadge.propTypes = {
  roleId: PropTypes.string,
  role: PropTypes.string,
  className: PropTypes.string,
};

RoleBadge.defaultProps = {
  roleId: undefined,
  role: undefined,
  className: undefined,
};

export default RoleBadge;
