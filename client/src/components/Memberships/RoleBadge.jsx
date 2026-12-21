import React from 'react';
import { useTranslation } from 'react-i18next';
import { useSelector } from 'react-redux';
import clsx from 'clsx';
import PropTypes from 'prop-types';

import selectors from '../../selectors';

import * as s from './RoleBadge.module.scss';

const RoleBadge = React.memo(({ role, roleId, className }) => {
  const [t] = useTranslation();
  const customRole = useSelector((state) => selectors.selectCoreSettings(state).boardRoles?.find((item) => item.id === roleId));

  if (!role) {
    return null;
  }

  return <span className={clsx(s.wrapper, s[role], className)}>{customRole ? customRole.name : t(`common.${role}`, { defaultValue: role })}</span>;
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
