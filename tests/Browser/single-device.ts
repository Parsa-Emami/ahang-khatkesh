import { expect, type Page } from "@playwright/test";

export async function prepareSingleDevice(page: Page, project: string) {
    const key = `synthetic-single-device-${project}`;
    await page.addInitScript((deviceKey) => {
        if (!sessionStorage.getItem("ak-playback-device-key-v1"))
            sessionStorage.setItem("ak-playback-device-key-v1", deviceKey);
    }, key);
}

export async function expectSingleDeviceControl(page: Page, project: string) {
    await expect
        .poll(async () => {
            const response = await page.request.get("/api/v1/playback/devices");
            if (!response.ok()) return false;
            const { data } = await response.json();
            const device = data.devices.find(
                (item: { device_key: string }) =>
                    item.device_key === `synthetic-single-device-${project}`,
            );
            return (
                !!device &&
                data.lease?.state === "active" &&
                data.lease.device_id === device.id
            );
        })
        .toBe(true);
}
