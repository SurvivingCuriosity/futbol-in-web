"use client";

import { MedallasUsuario } from "@/src/features/user/detalle/components/MedallasUsuario";
import { DataTable } from "@/src/shared/components/Tabla/Table";
import { Column } from "@/src/shared/components/Tabla/types";
import { UsuarioEnRanking } from "futbol-in-core/types";
import { Link } from "@/src/i18n/navigation";
import { useTranslations } from "next-intl";
import { useMemo } from "react";

const getColumns = (
  t: ReturnType<typeof useTranslations<"ranking.tabla">>
): Column<UsuarioEnRanking>[] => [
  {
    key: "posicion",
    header: (sortState) => (
      <span>
        {t("posicion")}
        {sortState.columnKey === "posicion" && (
          <span className="ml-1">
            {sortState.direction === "asc" ? "▲" : "▼"}
          </span>
        )}
      </span>
    ),
    accessor: (row) => row.posicion,
    sortable: true,
    cell: ({ row }) => {
      // JSX personalizado en la celda
      return <strong className="text-primary">#{row.posicion + 1 || 0}</strong>;
    },
  },
  {
    key: "usuario",
    header: t("usuario"),
    accessor: (row) => row.usuario,
    sortable: false,
    cell: ({ row }) => {
      // JSX personalizado en la celda
      return (
        <Link
          className="underline"
          href={`/app/user/${row.usuario}`}
        >
          {row.usuario}
        </Link>
      );
    },
  },
  {
    key: "createdAt",
    header: t("medallas"),
    accessor: (row) => row.createdAt ?? "",
    sortable: false,
    cell: ({ row }) => (
      <MedallasUsuario createdAt={row.createdAt} userId={row.id} provincias={row.provincias} perfilCompleto={row.perfilCompleto} size={22} showTooltip={false} showLabel={false} />
    ),
  },
  {
    key: "spotsCreados",
    header: (sortState) => (
      <span>
        {t("futbolinesAgregados")}
        {sortState.columnKey === "age" && (
          <span className="ml-1">
            {sortState.direction === "asc" ? "▲" : "▼"}
          </span>
        )}
      </span>
    ),
    accessor: (row) => row.spotsCreados,
    sortable: true,
    sortFn: (a, b) => a.spotsCreados - b.spotsCreados, // Ejemplo de sortFn personalizado
    cell: ({ row }) => {
      // JSX personalizado en la celda
      return <div>{row.spotsCreados}</div>;
    },
  }
];

export default function TablaRankingUsuarios({
  users,
}: {
  users: UsuarioEnRanking[];
}) {
  const t = useTranslations("ranking.tabla");
  const columns = useMemo(() => getColumns(t), [t]);
  return <DataTable data={users} columns={columns} />;
}
