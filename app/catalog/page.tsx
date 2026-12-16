"use client";
import { useEffect, useState } from "react";
import Header from "@/components/Header";

const kinds = ["products", "activities", "coupons"] as const;
type Kind = typeof kinds[number];

function emptyRow(kind: Kind) {
  const id = `${kind.slice(0, 1).toUpperCase()}${Date.now().toString().slice(-5)}`;
  if (kind === "products") {
    return { id, name: "新商品", category: "零食", tags: ["新品"], price: 19.9, stock: 50, rating: 4.5, description: "请补充商品描述" };
  }
  if (kind === "activities") {
    return { id, name: "新活动", type: "threshold_reduction", threshold: 99, discount: 10, enabled: true, description: "请补充活动说明" };
  }
  return { id, name: "新优惠券", threshold: 59, discount: 5, enabled: true, stackable: true };
}

export default function CatalogPage() {
  const [kind, setKind] = useState<Kind>("products");
  const [rows, setRows] = useState<any[]>([]);
  const [saved, setSaved] = useState("");
  const [error, setError] = useState("");

  async function load(k: Kind) {
    setError("");
    try {
      const response = await fetch(`/api/catalog/${k}`);
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "加载失败");
      setRows(Array.isArray(data) ? data : []);
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : String(reason));
      setRows([]);
    }
  }

  useEffect(() => { void load(kind); }, [kind]);

  function update(i: number, key: string, value: any) {
    setRows(x => x.map((r, n) => n === i ? { ...r, [key]: value } : r));
  }

  async function save() {
    setError("");
    try {
      const response = await fetch(`/api/catalog/${kind}`, { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify(rows) });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(data.error || "保存失败");
      setSaved("已保存并创建版本");
    } catch (reason) {
      setSaved("");
      setError(reason instanceof Error ? reason.message : String(reason));
    }
  }

  return <div className="shell"><Header/><main className="page">
    <div className="hero-row"><div><div className="eyebrow">Local commerce data</div><h1>商品与营销数据</h1><p className="sub">可视化维护本地商品、活动和优惠券；保存后 Tool 立即读取最新数据。</p></div><button className="primary" onClick={() => void save()}>保存数据</button></div>
    {saved && <div className="save-banner">{saved}</div>}
    {error && <div className="error" style={{ marginBottom: 16 }}>{error}</div>}
    <div className="ops-tabs">{kinds.map(k => <button className={kind === k ? "active" : ""} onClick={() => setKind(k)} key={k}>{k === "products" ? "商品" : k === "activities" ? "活动" : "优惠券"}</button>)}</div>
    <section className="catalog-grid">{rows.map((row, i) => <article className="card catalog-card" key={row.id || i}><div className="catalog-card-head"><strong>{row.name || row.id}</strong><button onClick={() => setRows(x => x.filter((_, n) => n !== i))}>删除</button></div>{Object.entries(row).map(([key, value]) => <label key={key}><span>{key}</span>{typeof value === "boolean" ? <button className={`switch ${value ? "on" : ""}`} onClick={() => update(i, key, !value)}/> : <input value={Array.isArray(value) ? value.join(", ") : String(value ?? "")} onChange={e => update(i, key, Array.isArray(value) ? e.target.value.split(/[,，]/).map(x => x.trim()).filter(Boolean) : typeof value === "number" ? Number(e.target.value) : e.target.value)}/>}</label>)}</article>)}</section>
    <button className="add-card" onClick={() => setRows(x => [...x, emptyRow(kind)])}>＋ 新增{kind === "products" ? "商品" : kind === "activities" ? "活动" : "优惠券"}</button>
  </main></div>;
}
