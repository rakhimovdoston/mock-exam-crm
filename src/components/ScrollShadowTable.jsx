import React, { useCallback, useEffect, useRef, useState } from "react";
import { Table } from "antd";

/**
 * antd Table whose body scrolls inside a fixed height, with soft fades at
 * the top and bottom edges that animate in only while there is more content
 * hidden in that direction. Without them a capped table looks complete when
 * it is not — the cut-off row reads as the last one.
 */
const ScrollShadowTable = ({ maxHeight = 480, className = "", ...props }) => {
  const wrapRef = useRef(null);
  const [edges, setEdges] = useState({ top: false, bottom: false });
  const [headerHeight, setHeaderHeight] = useState(0);

  const measure = useCallback(() => {
    const wrap = wrapRef.current;
    const body = wrap?.querySelector(".ant-table-body");
    if (!body) return;
    const header = wrap.querySelector(".ant-table-header");
    setHeaderHeight(header ? header.offsetHeight : 0);
    // 1px slack: fractional scroll positions on zoomed screens never reach
    // the exact bottom, which would leave the fade stuck on.
    const top = body.scrollTop > 1;
    const bottom = body.scrollTop + body.clientHeight < body.scrollHeight - 1;
    setEdges((prev) =>
      prev.top === top && prev.bottom === bottom ? prev : { top, bottom }
    );
  }, []);

  // The body element is created by antd and replaced when data arrives, so it
  // is looked up again whenever the rows change rather than captured once.
  useEffect(() => {
    const body = wrapRef.current?.querySelector(".ant-table-body");
    if (!body) return;
    measure();
    body.addEventListener("scroll", measure, { passive: true });
    const observer = new ResizeObserver(measure);
    observer.observe(body);
    return () => {
      body.removeEventListener("scroll", measure);
      observer.disconnect();
    };
  }, [measure, props.dataSource, props.loading]);

  return (
    <div ref={wrapRef} className={`scroll-shadow-table ${className}`}>
      <Table {...props} pagination={false} scroll={{ y: maxHeight }} />
      <div
        className="scroll-shadow-table__fade scroll-shadow-table__fade--top"
        data-visible={edges.top}
        style={{ top: headerHeight }}
        aria-hidden
      />
      <div
        className="scroll-shadow-table__fade scroll-shadow-table__fade--bottom"
        data-visible={edges.bottom}
        aria-hidden
      />
    </div>
  );
};

export default ScrollShadowTable;
