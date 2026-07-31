type Command = {
  cmd: string;
  aliases?: string;
  desc: string;
};

export default function CommandTable({
  commands,
  colCommand = "Command",
  colAliases = "Aliases",
  colDesc = "What it does",
}: {
  commands: Command[];
  colCommand?: string;
  colAliases?: string;
  colDesc?: string;
}) {
  return (
    <div className="overflow-x-auto rounded-xl border border-surface-variant">
      <table className="w-full text-body-4">
        <thead>
          <tr className="bg-surface-container-low text-left">
            <th className="px-6 py-4 font-bold whitespace-nowrap">
              {colCommand}
            </th>
            <th className="px-6 py-4 font-bold whitespace-nowrap hidden sm:table-cell">
              {colAliases}
            </th>
            <th className="px-6 py-4 font-bold">{colDesc}</th>
          </tr>
        </thead>
        <tbody>
          {commands.map((c) => (
            <tr
              key={c.cmd}
              className="border-t border-surface-variant/60 hover:bg-surface-container-low/50 transition-colors"
            >
              <td className="px-6 py-4 whitespace-nowrap">
                <code className="text-code-6 text-primary bg-black/40 px-2 py-0.5 rounded">
                  {c.cmd}
                </code>
              </td>
              <td className="px-6 py-4 text-on-surface-variant whitespace-nowrap hidden sm:table-cell">
                {c.aliases ?? "—"}
              </td>
              <td className="px-6 py-4 text-on-surface-variant">
                {c.desc}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
