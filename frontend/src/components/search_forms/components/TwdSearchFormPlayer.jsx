import { Select } from "@/components";
import { AUTHOR } from "@/constants";
import { useFetch } from "@/hooks";

const TwdSearchFormPlayer = ({ inPda, value, form }) => {
  const url = `${import.meta.env.VITE_API_URL}/${inPda ? "pda" : "twd"}/authors`;
  const { value: players } = useFetch(url, {});

  const handleChange = (v) => {
    form[AUTHOR] = v?.value ?? "";
  };

  const loadOptions = async (inputValue) => {
    if (inputValue.length >= 3) {
      const { transliterate } = await import("transliteration/latin");

      return players
        .filter((v) =>
          transliterate(v).toLowerCase().includes(transliterate(inputValue).toLowerCase()),
        )
        .map((v) => {
          return {
            label: v,
            value: v,
          };
        });
    }
  };

  return (
    <div className="flex items-center">
      <div className="w-1/4">
        <div className="text-fgSecondary dark:text-fgSecondaryDark font-bold">
          {inPda ? "Author" : "Winner"}:
        </div>
      </div>
      <div className="w-3/4">
        <Select
          variant="async"
          cacheOptions
          autoFocus={false}
          placeholder="Name"
          loadOptions={loadOptions}
          isClearable
          isSearchable
          value={
            value
              ? {
                  label: value,
                  value: value,
                }
              : null
          }
          onChange={handleChange}
        />
      </div>
    </div>
  );
};

export default TwdSearchFormPlayer;
