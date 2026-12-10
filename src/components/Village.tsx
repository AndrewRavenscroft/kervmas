import type { ReactNode } from 'react'

export function Village({ children }: { children: ReactNode }) {
  return (
    <div className="village-scroll" tabIndex={0} role="region" aria-label="Explore the Christmas village; scroll sideways to see every door">
      <div className="village-scene">
        <img className="village-backdrop" src={`${import.meta.env.BASE_URL}village.png`} alt="" />
        <div className="village-sign">
          <div className="bauble-sphere">
            <img src={`${import.meta.env.BASE_URL}kerv-bauble.png`} alt="Kerv" />
          </div>
        </div>
        <div className="village-landmarks">{children}</div>
      </div>
    </div>
  )
}
