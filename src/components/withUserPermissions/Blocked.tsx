import PropTypes from 'prop-types';
import React, { useEffect } from 'react';
import { useRouter } from 'next/router';

const Blocked = ({ loading, redirect, redirectUrl, message }: any) => {
  const router = useRouter();

  useEffect(() => {
    if (redirect) {
      if (loading) return () => clearTimeout(timer);
      const timer = setTimeout(() => {
        router.push(redirectUrl);
      }, 100);
      return () => clearTimeout(timer);
    }
  }, [loading, redirect]);

  return (
    <div className="py-24">
      <h3 className="mx-auto max-w-xl text-center">{message}</h3>
    </div>
  );
};

Blocked.propTypes = {
  message: PropTypes.string,
  redirectUrl: PropTypes.string,
  redirect: PropTypes.bool,
  loading: PropTypes.bool,
};

Blocked.defaultProps = {
  message: '',
  redirectUrl: '',
  redirect: true,
  loading: false,
};

export default Blocked;
