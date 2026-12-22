import React from 'react';
import PropTypes from 'prop-types';

import * as s from './GroupBadge.module.scss';

function GroupBadge({ name, color }) {
  const value = /^#[0-9a-f]{6}$/i.test(color || '') ? color : '#3b82f6';
  return (
    <span className={s.badge} style={{ borderColor: value }} title={name}>
      <span className={s.dot} style={{ backgroundColor: value }} aria-hidden="true" />
      {name}
    </span>
  );
}
GroupBadge.propTypes = { name: PropTypes.string.isRequired, color: PropTypes.string };
GroupBadge.defaultProps = { color: undefined };

export default React.memo(GroupBadge);
