import { Drawer } from "expo-router/drawer";
import CustomDrawer from "../../components/CustomDrawer";

export default function DrawerLayout(): JSX.Element {
  return (
    <Drawer
      drawerContent={(props) => <CustomDrawer {...props} />}
      screenOptions={{
        headerShown: false,
        drawerType: "slide",
        overlayColor: "rgba(0,0,0,0.4)",
        drawerStyle: {
          backgroundColor: "#0B0F2F",
          width: 280,
        },
      }}
    >
      <Drawer.Screen name="(tabs)" />
    </Drawer>
  );
}