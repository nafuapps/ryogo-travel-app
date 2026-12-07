"use client"

import { addVehicleAction } from "@/app/actions/vehicles/addVehicleAction"
import {
  RyogoDefaultButton,
  RyogoOutlineButton,
} from "@/components/buttons/ryogoButtons"
import {
  VehicleBrandEnum,
  VehicleColorEnum,
  VehicleTypesEnum,
} from "@ryogo-travel-app/db/schema"
import { useTranslations } from "next-intl"
import { useRouter } from "next/navigation"
import { useTransition } from "react"
import { toast } from "sonner"
import RyogoAlertDialog from "./ryogoAlertDialog"

export default function QuickAddVehicleAlertButton({
  agencyId,
  addedByUserId,
  vehicleNumber,
  type,
  brand,
  color,
  model,
  disabled,
  isOnboarding,
}: {
  agencyId: string
  addedByUserId: string
  vehicleNumber: string
  type: VehicleTypesEnum
  brand: VehicleBrandEnum
  color: VehicleColorEnum
  model: string
  disabled: boolean
  isOnboarding?: boolean
}) {
  const t = useTranslations("Dashboard.Buttons.QuickAddVehicle")

  const [isPending, startTransition] = useTransition()
  const router = useRouter()

  async function quickAddVehicle() {
    startTransition(async () => {
      const addedVehicle = await addVehicleAction({
        agencyId,
        addedByUserId,
        vehicleNumber,
        type,
        brand,
        color,
        model,
      })

      if (addedVehicle) {
        toast.success(t("Success"))
        router.replace(
          isOnboarding
            ? `/onboarding/add-driver`
            : `/dashboard/vehicles/${addedVehicle.id}?feedback=true`,
        )
      } else {
        //If failed, show error
        toast.error(t("Error"))
      }
    })
  }

  return (
    <RyogoAlertDialog
      title={t("Title")}
      desc={t("Desc")}
      noCTA={t("NoCTA")}
      labelChild={
        <RyogoOutlineButton
          disabled={disabled}
          label={t("Label")}
          labelColor={"brand"}
          size={"lg"}
        />
      }
    >
      <RyogoDefaultButton
        onClick={quickAddVehicle}
        disabled={isPending}
        showSpinner={isPending}
        label={isPending ? t("Loading") : t("YesCTA")}
      />
    </RyogoAlertDialog>
  )
}
