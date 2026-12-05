const ResponsiveWrapper = ({ children, className = "", as: Component = "div" }) => {
  return (
    <Component className={`mx-auto w-full py-6 sm:py-8 px-4 sm:px-6 lg:px-10 ${className}`.trim()}>
      {children}
    </Component>
  );
};

export default ResponsiveWrapper;
